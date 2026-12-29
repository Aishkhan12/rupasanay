"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  Collapse,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useFirebaseBalance } from "@/hooks/useFirebaseBalance";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getUserLedgers } from "@/redux/slices/ledgersSlice";

const PRIMARY = "#5B1A8D";
const CHEVRON = "#4F8CFF";
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
] as const;

const formatPassbookDate = (value?: string | Date) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const day = String(date.getDate()).padStart(2, "0");
  const month = MONTHS[date.getMonth()];
  const year = String(date.getFullYear()).slice(-2);
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const hours24 = date.getHours();
  const ampm = hours24 >= 12 ? "PM" : "AM";
  const hours = hours24 % 12 || 12;

  return `${day} ${month} ${year} ${hours}:${minutes} ${ampm}`;
};

const formatAmount = (value: number) =>
  Number(value || 0).toLocaleString("en-IN");

export default function Passbook() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get('type') || '';
  console.log("type", type);
  
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("user_data") || "{}") : {};
  const userId = user._id || user.id;
  const { balance } = useFirebaseBalance({ userId, initialBalance: 0 });
  const dispatch = useAppDispatch();
  const { list: transactionData, loading } = useAppSelector((state) => state.ledgers);

  const handleBack = () => router.back();

  const handleToggle = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  useEffect(() => {
    if (userId) {
      dispatch(getUserLedgers({ userId, page: 1, limit: 100, particulars: type || '' }));
    }
  }, [dispatch, userId, type]);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#fff",
          pt: { xs: 7, sm: 8 },
          pb: { xs: 4, sm: 5 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="PASSBOOK"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={true}
          balance={balance}
          showLogo={true}
          logoText="Rupa999"
          backgroundColor={PRIMARY}
        />

        {/* Main Content Area */}
        <Container
          maxWidth={false}
          sx={{
            px: 2,
            py: 3,
            position: "relative",
            // height: "calc(100vh - 112px)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Transaction Details Banner */}
          <Box
            sx={{
              position: "sticky",
              bgcolor: PRIMARY,
              borderRadius: 2,
              px: 2,
              py: 1.5,
              mb: 2,
              textAlign: "center",
            }}
          >
            <Typography
              sx={{
                color: "#fff",
                fontSize: "0.95rem",
                fontWeight: 600,
              }}
            >
             {type || "Transaction Details"}
            </Typography>
          </Box>

          {/* Transaction Entries List - Scrollable */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              overflowY: "auto",
              flex: 1,
              // Hide scrollbar
              "&::-webkit-scrollbar": {
                display: "none",
              },
              msOverflowStyle: "none",
              scrollbarWidth: "none",
            }}
          >
            {loading && (
              <Typography sx={{ textAlign: "center", color: "#666", py: 2 }}>
                Loading transactions...
              </Typography>
            )}

            {!loading && transactionData.length === 0 && (
              <Typography sx={{ textAlign: "center", color: "#666", py: 2 }}>
                No transactions found.
              </Typography>
            )}

            {!loading && transactionData.map((transaction) => {
              const id = transaction._id || transaction.id || Math.random().toString();
              const isExpanded = expandedId === id;

              const isDebit = (transaction.debit || 0) > 0;
              const amount = isDebit
                ? transaction.debit || 0
                : transaction.credit || 0;
              const typeLabel = isDebit ? "Dr" : "Cr";
              const dateTime = formatPassbookDate(transaction.date);
              const description =
                transaction.particulars ||
                transaction.remarks ||
                transaction.gameName ||
                transaction.marketName ||
                "Transaction";

              return (
                <Paper
                  key={id}
                  elevation={0}
                  sx={{
                    borderRadius: "14px",
                    bgcolor: "#fff",
                    border: "1px solid #EDEDED",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                    overflow: "hidden",
                    flexShrink: 0,
                  }}
                >
                  <Box
                    onClick={() => handleToggle(id)}
                    sx={{
                      px: 2,
                      py: 1.5,
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      cursor: "pointer",
                      bgcolor: isExpanded ? "#EFEDFF" : "#fff",
                      // gap: 1,
                    }}
                  >
                    <Box sx={{ flex: 1, minWidth: 0,}}>
                      <Typography
                        sx={{
                          fontSize: "0.92rem",
                          fontWeight: 700,
                          color: "#555",
                          lineHeight: 1.3,
                          mb: 0.7,
                        }}
                      >
                        {dateTime}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: "0.82rem",
                          color: "#9E9E9E",
                          lineHeight: 1.3,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {description}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        flexShrink: 0,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: "0.92rem",
                          fontWeight: 700,
                          color: "#333",
                          lineHeight: 1.3,
                          whiteSpace: "nowrap",
                          mb: 0.6,
                        }}
                      >
                        ₹ {formatAmount(amount)}{" "}
                        <Box
                          component="span"
                          sx={{
                            color: isDebit ? "#E53935" : "#2E7D32",
                            fontWeight: 700,
                          }}
                        >
                          {typeLabel}
                        </Box>
                      </Typography>
                      <Icon
                        icon={isExpanded ? "mdi:chevron-up" : "mdi:chevron-down"}
                        width={22}
                        height={22}
                        color={CHEVRON}
                      />
                    </Box>
                  </Box>

                  {/* Expanded Details */}
                  <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                    <Box
                      sx={{
                        px: 2,
                        pb: 2,
                        borderTop: "1px solid #e0e0e0",
                        pt: 1.5,
                      }}
                    >
                      {/* Particulars */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontWeight: 500,
                          }}
                        >
                          Particulars:
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#333",
                            fontWeight: 500,
                          }}
                        >
                          {transaction.particulars || "-"}
                        </Typography>
                      </Box>

                      {/* Amounts */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontWeight: 500,
                          }}
                        >
                          Debit / Credit:
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#333",
                            fontWeight: 500,
                          }}
                        >
                          ₹ {transaction.debit || 0} / ₹ {transaction.credit || 0}
                        </Typography>
                      </Box>

                      {/* Balance */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontWeight: 500,
                          }}
                        >
                          Balance:
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#333",
                            fontWeight: 400,
                            textAlign: "right",
                            maxWidth: "70%",
                            lineHeight: 1.4,
                          }}
                        >
                          ₹ {transaction.balance ?? 0}
                        </Typography>
                      </Box>

                      {/* Remarks */}
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          mt: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#666",
                            fontWeight: 500,
                          }}
                        >
                          Remarks:
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "0.85rem",
                            color: "#333",
                            fontWeight: 400,
                            textAlign: "right",
                            maxWidth: "70%",
                            lineHeight: 1.4,
                          }}
                        >
                          {transaction.remarks || "-"}
                        </Typography>
                      </Box>
                    </Box>
                  </Collapse>
                </Paper>
              );
            })}
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

