"use client";

import React from "react";
import { Box, Container, Paper, Typography } from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import GameAppBar from "./custom/GameAppBar";

type FundCard = {
  title: string;
  subtitle: string;
  icon: string;
  onPress: () => void;
};

export default function FundScreenPage() {
  const router = useRouter();

  const cards: FundCard[] = [
    {
      title: "Add Fund",
      subtitle: "You can add fund to your wallet",
      icon: "mdi:cash-plus",
      onPress: () => router.push("/game-dashboard/add-money"),
    },
    {
      title: "Withdraw Fund",
      subtitle: "You can withdraw winnings",
      icon: "mdi:cash-minus",
      onPress: () => router.push("/game-dashboard/withdraw"),
    },
    {
      title: "Add Bank Details",
      subtitle: "You can withdraw winnings",
      icon: "mdi:bank",
      onPress: () => router.push("/bank-detail"),
    },
    {
      title: "Add UPI Details",
      subtitle: "You can withdraw winnings",
      icon: "mdi:qrcode",
      onPress: () => router.push("/upi"),
    },
    {
      title: "Fund Deposit History",
      subtitle: "You can view your deposit history",
      icon: "mdi:cash-sync",
      onPress: () => router.push("/game-dashboard/passbook?type=Deposit"),
    },
    {
      title: "Fund Withdraw History",
      subtitle: "You can view your withdrawal history",
      icon: "mdi:cash-refund",
      onPress: () => router.push("/game-dashboard/passbook?type=Withdrawal"),
    },
  ];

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
          pt: 2,
          pb: 4,
        }}
      >
        {/* App Bar */}
        <GameAppBar title="Funds" />

        <Container
          maxWidth={false}
          sx={{
            maxWidth: 425,
            mx: "auto",
            pt: 10,
            pb: 3,
            px: 2,
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          {cards.map((card) => (
            <Paper
              key={card.title}
              elevation={1}
              onClick={card.onPress}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                px: 2,
                py: 2,
                borderRadius: 2,
                cursor: "pointer",
                transition: "transform 0.12s ease, box-shadow 0.12s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.12)",
                },
              }}
            >
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 2,
                  bgcolor: "#6B2C91",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  flexShrink: 0,
                }}
              >
                <Icon icon={card.icon} width={22} height={22} />
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  sx={{
                    fontWeight: 700,
                    fontSize: "1rem",
                    color: "#111",
                    mb: 0.2,
                  }}
                >
                  {card.title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    color: "#555",
                    lineHeight: 1.4,
                  }}
                >
                  {card.subtitle}
                </Typography>
              </Box>

              <Icon icon="mdi:chevron-right" width={22} height={22} color="#777" />
            </Paper>
          ))}
        </Container>
      </Box>
    </Box>
  );
}
