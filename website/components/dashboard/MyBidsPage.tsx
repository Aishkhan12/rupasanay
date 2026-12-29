"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Box, Container, Grid, Paper, Typography } from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "./custom/GameAppBar";
import { STARLINE_ENABLED } from "@/constants/features";
import { useWhatsAppGroup } from "@/hooks/useWhatsAppGroup";

interface BidCard {
  id: number;
  title: string;
  subtitle: string;
  bgColor: string;
  icon: string;
  path?: string;
  external?: boolean;
}

const cards: BidCard[] = [
  {
    id: 1,
    title: "BID HISTORY",
    subtitle: "You can view your market bid history",
    bgColor: "#4B0082",
    icon: "mdi:hammer-screwdriver",
    path: "/game-dashboard/bid-history",
  },
  {
    id: 2,
    title: "WINNING HISTORY",
    subtitle: "You can view your market result history",
    bgColor: "#175F91",
    icon: "mdi:trophy",
    path: "/game-dashboard/winning-history",
  },
  ...(STARLINE_ENABLED
    ? [
        {
          id: 3,
          title: "STARLINE BID HISTORY",
          subtitle: "You can view your Starline bid history",
          bgColor: "#D44E0F",
          icon: "mdi:star-circle-outline",
          path: "/game-dashboard/starline-bid-history",
        },
        {
          id: 4,
          title: "STARLINE WIN HISTORY",
          subtitle: "You can view your Starline bid history",
          bgColor: "#DA3F57",
          icon: "mdi:trophy",
          path: "/game-dashboard/starline-winning-history",
        },
      ]
    : []),
];

// Sits where the two Starline cards used to be
const WHATSAPP_GROUP_CARD: BidCard = {
  id: 5,
  title: "Whatsapp Group",
  subtitle: "Join our official WhatsApp group",
  bgColor: "#25D366",
  icon: "mdi:whatsapp",
  external: true,
};

export default function MyBidsPage() {
  const router = useRouter();
  const { isEnabled: whatsappGroupEnabled, openGroup } = useWhatsAppGroup();

  const visibleCards =
    !STARLINE_ENABLED && whatsappGroupEnabled ? [...cards, WHATSAPP_GROUP_CARD] : cards;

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
          pt: 10, // space for fixed app bar
          pb: 3,
        }}
      >
        {/* Decorative circles (light background accents) */}
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: "#7091F5",
            opacity: 0.08,
            top: 40,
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
            bottom: 20,
            right: -90,
          }}
        />

        {/* Top bar */}
        <GameAppBar title="MY BIDS" />

        {/* Main content */}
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
          <Grid container spacing={2}>
            {visibleCards.map((card) => (
              <Grid item xs={6} key={card.id}>
                <Paper
                  onClick={() =>
                    card.external ? openGroup() : router.push(card.path as string)
                  }
                  elevation={0}
                  sx={{
                    bgcolor: card.bgColor,
                    color: "#fff",
                    borderRadius: 2,
                    px: 2,
                    py: 3,
                    height: "100%",
                    position: "relative",
                    overflow: "hidden",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                    boxShadow:
                      "0px 6px 18px rgba(0, 0, 0, 0.12), 0px 2px 6px rgba(0, 0, 0, 0.08)",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow:
                        "0px 10px 22px rgba(0, 0, 0, 0.18), 0px 4px 10px rgba(0, 0, 0, 0.12)",
                    },
                  }}
                >
                  <Icon
                    icon={card.icon}
                    width={68}
                    height={68}
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      opacity: 0.12,
                    }}
                  />

                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, fontSize: "0.95rem" }}
                  >
                    {card.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      mt: 0.75,
                      fontSize: "0.78rem",
                      color: "rgba(255,255,255,0.85)",
                      lineHeight: 1.3,
                    }}
                  >
                    {card.subtitle}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>
    </Box>
  );
}
