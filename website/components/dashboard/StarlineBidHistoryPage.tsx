"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Card,
  CardContent,
  Collapse,
  Container,
  IconButton,
  Typography,
  CircularProgress,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "./custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getBidsAsync } from "@/redux/services/bidsService";

interface StarlineBidItem {
  id: string | number;
  date: string;
  time: string;
  gameName: string;
  digits: string;
  amount: string;
  details: string;
}

function formatDate(d: string | undefined) {
  if (!d) return "N/A";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
  } catch {
    return "N/A";
  }
}

function formatTime(d: string | undefined) {
  if (!d) return "N/A";
  try {
    const dt = new Date(d);
    return dt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "N/A";
  }
}

export default function StarlineBidHistoryPage() {
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const dispatch = useAppDispatch();
  const { bidsList, listLoading } = useAppSelector((state) => state.bids);

  useEffect(() => {
    dispatch(getBidsAsync({ page: 1, limit: 50, marketType: "starline" }));
  }, [dispatch]);

  const starlineBidHistory: StarlineBidItem[] = (Array.isArray(bidsList) ? bidsList : []).map((bid: any) => {
    const gameName = bid.starlineMarketId?.name || bid.marketId?.name || "Starline";
    const digit = bid.bidTable?.digit ?? (Array.isArray(bid.bidTable) ? bid.bidTable.map((e: any) => e.digit).join(", ") : "N/A");
    const totalPoints = bid.totalPoints ?? bid.totalBid ?? 0;
    return {
      id: bid._id ?? bid.id ?? Math.random(),
      date: formatDate(bid.createdAt),
      time: formatTime(bid.createdAt),
      gameName: gameName.toUpperCase?.() || gameName,
      digits: String(digit),
      amount: "₹ " + Number(totalPoints).toFixed(2),
      details: "Bid placed for " + digit + " in " + gameName + " - " + (bid.gameType || "game"),
    };
  });

  const toggle = (id: string | number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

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
          pt: 7,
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
            bottom: 100,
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
            bottom: -90,
            right: -90,
          }}
        />

        <GameAppBar title="STARLINE BID HISTORY" />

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
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Starline Bid Details
            </Typography>
          </Box>

          {listLoading ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          ) : starlineBidHistory.length === 0 ? (
            <Typography sx={{ textAlign: "center", color: "#666", py: 3 }}>
              No starline bid history found.
            </Typography>
          ) : null}

          {!listLoading && starlineBidHistory.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <Card
                key={item.id}
                elevation={3}
                sx={{
                  mb: 2,
                  borderRadius: 2,
                  overflow: "hidden",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease",
                  transform: isExpanded ? "translateY(-2px)" : "none",
                }}
              >
                <CardContent
                  sx={{
                    bgcolor: isExpanded ? "#EDE9FF" : "#fff",
                    display: "flex",
                    flexDirection: "column",
                    gap: 0.75,
                    cursor: "pointer",
                  }}
                  onClick={() => toggle(item.id)}
                >
                  <Typography
                    sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#111" }}
                  >
                    {item.date}
                  </Typography>
                  <Typography sx={{ color: "#555", fontSize: "0.9rem" }}>
                    {item.digits} - ({item.gameName})
                  </Typography>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography
                      sx={{ fontWeight: 700, fontSize: "0.95rem", color: "#111" }}
                    >
                      {item.amount}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                      <Typography sx={{ color: "#666", fontSize: "0.85rem" }}>
                        {item.time}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle(item.id);
                        }}
                        sx={{ color: "#5B1A8D" }}
                        aria-label="expand"
                      >
                        <Icon
                          icon={isExpanded ? "mdi:chevron-up" : "mdi:chevron-down"}
                          width={22}
                          height={22}
                        />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>

                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                  <CardContent
                    sx={{
                      bgcolor: "#fff",
                      borderTop: "1px solid #e0e0e0",
                      pt: 1,
                    }}
                  >
                    <Typography sx={{ color: "#333", fontSize: "0.9rem" }}>
                      Bid ID: #{String(item.id).slice(-6)}BH
                    </Typography>
                    <Typography sx={{ color: "#333", fontSize: "0.9rem", mt: 0.5 }}>
                      Time: {item.time}
                    </Typography>
                    <Typography sx={{ color: "#555", fontSize: "0.9rem", mt: 0.5 }}>
                      {item.details}
                    </Typography>
                  </CardContent>
                </Collapse>
              </Card>
            );
          })}
        </Container>
      </Box>
    </Box>
  );
}
