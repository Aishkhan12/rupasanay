"use client";

import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Collapse,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "./custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getWinningBidsAsync } from "@/redux/services/bidsService";

interface BidWinningItem {
  id: string;
  date: string;
  time: string;
  bidNumber: string;
  game: string;
  amount: string;
  details: string;
  bidAmount: number;
  status: string;
}

export default function BidWinningHistoryPage() {
  const dispatch = useAppDispatch();
  const { winningBidsList, winningListLoading, error } = useAppSelector(
    (state) => state.bids
  );
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(new Set());

  // Fetch winning bids - only main market
  useEffect(() => {
    dispatch(getWinningBidsAsync({ page: 1, limit: 50, marketType: "main" }));
  }, [dispatch]);

  // Cards are expanded by default (same as the app); track the ones closed
  useEffect(() => {
    setCollapsedIds(new Set());
  }, [winningBidsList]);

  const bidWinningData: BidWinningItem[] = (
    Array.isArray(winningBidsList) ? winningBidsList : []
  ).map((bid: any, index: number) => {
    const date = new Date(bid.createdAt);
    return {
      id: String(bid._id ?? index),
      date: date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      bidNumber: bid.bidTable?.digit || "N/A",
      game: bid.marketId?.name || bid.starlineMarketId?.name || "N/A",
      amount: `₹ ${bid.winAmount?.toLocaleString("en-IN") || 0}`,
      details: `Winning credited for ${bid.gameType || "game"}`,
      bidAmount: bid.totalPoints || 0,
      status: bid.status || "won",
    };
  });

  const toggle = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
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

        <GameAppBar title="BID WINNING HISTORY" />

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
              Bid Winning Details
            </Typography>
          </Box>

          {winningListLoading ? (
            <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 6, gap: 1.5 }}>
              <CircularProgress sx={{ color: "#6B2C91" }} />
              <Typography sx={{ color: "#666", fontSize: "0.9rem" }}>
                Loading winning history...
              </Typography>
            </Box>
          ) : error ? (
            <Typography sx={{ textAlign: "center", color: "#d32f2f", py: 6 }}>
              {error}
            </Typography>
          ) : bidWinningData.length === 0 ? (
            <Typography sx={{ textAlign: "center", color: "#666", py: 6 }}>
              No winning bids found
            </Typography>
          ) : (
            bidWinningData.map((item) => {
              const isExpanded = !collapsedIds.has(item.id);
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
                    <Typography
                      sx={{ color: "#222", fontSize: "0.95rem", fontWeight: 600 }}
                    >
                      Winning Digit - {item.bidNumber} ({item.game})
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.95rem",
                          color: "#d32f2f",
                        }}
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
                        Status: {item.status === "won" ? "Credited" : item.status}
                      </Typography>
                      <Typography sx={{ color: "#333", fontSize: "0.9rem", mt: 0.5 }}>
                        Bid Amount: ₹{item.bidAmount?.toLocaleString("en-IN") || 0}
                      </Typography>
                      <Typography sx={{ color: "#555", fontSize: "0.9rem", mt: 0.5 }}>
                        {item.details}
                      </Typography>
                    </CardContent>
                  </Collapse>
                </Card>
              );
            })
          )}
        </Container>
      </Box>
    </Box>
  );
}
