"use client";

import React, { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Collapse,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "./custom/GameAppBar";

interface BidHistoryItem {
  id: number;
  date: string;
  time: string;
  jodi: string;
  game: string;
  amount: string;
  details: string;
}

const bidHistoryData: BidHistoryItem[] = [
  {
    id: 1,
    date: "10 Oct’25",
    time: "11:45 AM",
    jodi: "47",
    game: "MILAN MORNING",
    amount: "₹ 200.00",
    details: "Bid placed for morning session",
  },
  {
    id: 2,
    date: "11 Oct’25",
    time: "2:15 PM",
    jodi: "23",
    game: "KALYAN",
    amount: "₹ 150.00",
    details: "Bid placed successfully",
  },
  {
    id: 3,
    date: "12 Oct’25",
    time: "5:30 PM",
    jodi: "19",
    game: "RAJDHANI NIGHT",
    amount: "₹ 100.00",
    details: "Evening session entry",
  },
];

export default function BidHistoryPage() {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const toggle = (id: number) => {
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

        <GameAppBar title="BID HISTORY" />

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
              Bid History
            </Typography>
          </Box>

          {bidHistoryData.map((item) => {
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
                    {item.jodi} - ({item.game})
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
                      Bid ID: #{item.id}92
                    </Typography>
                    <Typography sx={{ color: "#333", fontSize: "0.9rem", mt: 0.5 }}>
                      Status: Completed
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
