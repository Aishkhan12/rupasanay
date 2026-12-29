"use client";

import React, { useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  Paper,
  CircularProgress,
} from "@mui/material";
import GameAppBar from "./custom/GameAppBar";
import { useTheme } from "@mui/material/styles";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getWinningBidsAsync } from "@/redux/services/bidsService";

interface StarlineWinItem {
  id: string | number;
  marketName: string;
  userName: string;
  session: string;
  amount: string;
  number: string;
  winAmount: string;
  createdAt: string;
}

function formatDateTime(d: string | undefined) {
  if (!d) return "N/A";
  try {
    const dt = new Date(d);
    return dt.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
  } catch {
    return "N/A";
  }
}

export default function StarlineWinningHistoryPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useAppDispatch();
  const { winningBidsList, winningListLoading } = useAppSelector((state) => state.bids);

  useEffect(() => {
    dispatch(getWinningBidsAsync({ page: 1, limit: 50, marketType: "starline" }));
  }, [dispatch]);

  const starlineWinData: StarlineWinItem[] = (Array.isArray(winningBidsList) ? winningBidsList : []).map((bid: any) => {
    const marketName = bid.starlineMarketId?.name || bid.marketId?.name || "Starline";
    const digit = bid.bidTable?.digit ?? (Array.isArray(bid.bidTable) ? bid.bidTable.map((e: any) => e.digit).join(", ") : "N/A");
    const totalPoints = bid.totalPoints ?? 0;
    const winAmount = bid.winAmount ?? bid.winningAmount ?? totalPoints * 8;
    const userName = bid.userId?.name || bid.userId?.username || "User";
    return {
      id: bid._id ?? bid.id ?? Math.random(),
      marketName: marketName.toUpperCase?.() || marketName,
      userName: String(userName),
      session: bid.session || "—",
      amount: "₹ " + Number(totalPoints).toFixed(2),
      number: String(digit),
      winAmount: "₹ " + Number(winAmount).toFixed(2),
      createdAt: formatDateTime(bid.createdAt || bid.declaredAt),
    };
  });

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          maxWidth: 425,
          width: "100%",
          minHeight: "100vh",
          position: "relative",
          bgcolor: "#f5f5f5",
          pt: 10,
          pb: 3,
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: "#7091F5",
            opacity: 0.08,
            top: 30,
            left: -80,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: "#7091F5",
            opacity: 0.08,
            bottom: 90,
            right: -90,
          }}
        />

        <GameAppBar title="STARLINE WIN HISTORY" />

        <Container
          maxWidth={false}
          sx={{
            maxWidth: 425,
            mx: "auto",
            pt: 2,
            pb: 2,
            px: 2,
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              bgcolor: "#5B1A8D",
              borderRadius: 1.5,
              py: 1.2,
              px: 2,
              mb: 2,
              textAlign: "center",
              color: "#fff",
              boxShadow: "0px 4px 12px rgba(0,0,0,0.12)",
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 700,
                fontSize: { xs: "0.9rem", sm: "1rem" },
              }}
            >
              Starline Win History
            </Typography>
          </Box>

          {winningListLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : starlineWinData.length === 0 ? (
            <Typography sx={{ textAlign: "center", color: "#666", py: 3 }}>
              No starline win history found.
            </Typography>
          ) : null}

          {!winningListLoading && starlineWinData.length > 0 && (isMobile ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
              {starlineWinData.map((item) => (
                <Card key={item.id} elevation={3} sx={{ borderRadius: 2 }}>
                  <CardContent sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: { xs: "0.9rem", sm: "0.98rem" },
                        color: "#111",
                      }}
                    >
                      {item.marketName}
                    </Typography>
                    <Typography
                      sx={{
                        color: "#555",
                        fontSize: { xs: "0.78rem", sm: "0.86rem" },
                      }}
                    >
                      Winner: {item.userName} • Session: {item.session}
                    </Typography>
                    <Typography
                      sx={{
                        color: "#111",
                        fontWeight: 700,
                        fontSize: { xs: "0.88rem", sm: "0.95rem" },
                      }}
                    >
                      Win: {item.winAmount}
                    </Typography>
                    <Typography
                      sx={{
                        color: "#333",
                        fontSize: { xs: "0.78rem", sm: "0.86rem" },
                      }}
                    >
                      Stake: {item.amount} • Number: {item.number}
                    </Typography>
                    <Typography
                      sx={{
                        color: "#666",
                        fontSize: { xs: "0.7rem", sm: "0.82rem" },
                      }}
                    >
                      {item.createdAt}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          ) : (
            <TableContainer
              component={Paper}
              elevation={3}
              sx={{
                borderRadius: 2,
              }}
            >
              <Table
                size="small"
                sx={{
                  tableLayout: "fixed",
                  "& th, & td": {
                    whiteSpace: "normal",
                    wordBreak: "break-word",
                    fontSize: "0.8rem",
                    px: 0.75,
                    py: 0.75,
                  },
                }}
              >
                <TableHead>
                  <TableRow>
                    <TableCell>Market</TableCell>
                    <TableCell>Winner</TableCell>
                    <TableCell>Session</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Number</TableCell>
                    <TableCell>Win</TableCell>
                    <TableCell>Created</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {starlineWinData.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.marketName}</TableCell>
                      <TableCell>{row.userName}</TableCell>
                      <TableCell>{row.session}</TableCell>
                      <TableCell>{row.amount}</TableCell>
                      <TableCell>{row.number}</TableCell>
                      <TableCell>{row.winAmount}</TableCell>
                      <TableCell>{row.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ))}
        </Container>
      </Box>
    </Box>
  );
}
