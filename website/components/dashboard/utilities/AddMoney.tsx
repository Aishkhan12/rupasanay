"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  IconButton,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";

const PRIMARY = "#5B1A8D";

const PREDEFINED_AMOUNTS = [
  300, 500, 1000, 2000, 5000, 10000, 20000, 30000, 40000,
];

export default function AddMoney() {
  const router = useRouter();
  const [points, setPoints] = useState<string>("");

  const handleBack = () => router.back();

  const handlePointsChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  };

  const handleAmountClick = (amount: number) => {
    setPoints(amount.toString());
  };

  const handleSubmit = () => {
    if (!points || Number(points) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const amount = Number(points);
    console.log("Adding points:", amount);
    // TODO: Implement actual API call to add points
    alert(`Successfully added ${amount} points!`);
    setPoints("");
  };

  const handleContactAdmin = () => {
    // TODO: Implement WhatsApp contact functionality
    window.open("https://wa.me/1234567890", "_blank");
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#fff",
        display: "flex",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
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
          zIndex: 1,
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="ADD POINTS"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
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
          }}
        >
          {/* Add Points Input Field */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              bgcolor: "#fff",
              borderRadius: 2,
              border: "1px solid #e0e0e0",
              overflow: "hidden",
              mb: 3,
              minHeight: 56,
            }}
          >
            {/* Money Icon */}
            <Box
              sx={{
                bgcolor: PRIMARY,
                px: 2,
                py: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minWidth: 56,
              }}
            >
              <Icon
                icon="mdi:cash-multiple"
                width={28}
                height={28}
                style={{ color: "#fff" }}
              />
            </Box>

            {/* Input Field */}
            <TextField
              size="small"
              placeholder="Add Points"
              value={points}
              onChange={(e) => handlePointsChange(e.target.value)}
              type="text"
              fullWidth
              variant="standard"
              InputProps={{
                disableUnderline: true,
              }}
              sx={{
                px: 2,
                "& .MuiInputBase-root": {
                  fontSize: "0.95rem",
                },
                "& .MuiInputBase-input": {
                  fontSize: "0.95rem",
                  color: "#333",
                  py: 0,
                },
              }}
            />
          </Box>

          {/* Predefined Point Options Grid */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 1.5,
              mb: 4,
            }}
          >
            {PREDEFINED_AMOUNTS.map((amount) => (
              <Button
                size="small"
                key={amount}
                variant="outlined"
                onClick={() => handleAmountClick(amount)}
                sx={{
                  borderRadius: 2,
                  borderColor: PRIMARY,
                  borderWidth: 1,
                  color: PRIMARY,
                  px: 2,
                  fontWeight: 600,
                  fontSize: "0.9rem",
                  textTransform: "none",
                  bgcolor: "#fff",
                  "&:hover": {
                    borderColor: PRIMARY,
                    bgcolor: "rgba(91, 26, 141, 0.05)",
                    borderWidth: 1,
                  },
                }}
              >
                {amount.toLocaleString()}
              </Button>
            ))}
          </Box>

          {/* Submit Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 4 }}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                px: 8,
                py: 1.5,
                fontWeight: 700,
                fontSize: "1rem",
                textTransform: "uppercase",
                minWidth: 200,
                "&:hover": { bgcolor: "#4a148c" },
              }}
            >
              SUBMIT
            </Button>
          </Box>

          {/* For any Fund query Section */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 1.5,
              mt: 4,
            }}
          >
            <Typography
              sx={{
                fontSize: "0.85rem",
                color: "#666",
                fontWeight: 500,
              }}
            >
              For any Fund query
            </Typography>
            <Button
              variant="outlined"
              onClick={handleContactAdmin}
              startIcon={
                <Icon
                  icon="mdi:whatsapp"
                  width={24}
                  height={24}
                  style={{ color: "#25D366" }}
                />
              }
              sx={{
                borderRadius: 2,
                borderColor: PRIMARY,
                borderWidth: 1,
                color: "#333",
                py: 1,
                px: 3,
                fontWeight: 600,
                fontSize: "0.9rem",
                textTransform: "none",
                bgcolor: "#fff",
                "&:hover": {
                  borderColor: PRIMARY,
                  bgcolor: "rgba(91, 26, 141, 0.05)",
                  borderWidth: 1,
                },
                "& .MuiButton-startIcon": {
                  marginRight: 1,
                },
              }}
            >
              Contact Admin
            </Button>
          </Box>
        </Container>

        {/* Decorative Background Elements */}
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: "200px",
            height: "200px",
            background:
              "radial-gradient(circle, rgba(91, 26, 141, 0.1) 0%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: "200px",
            height: "200px",
            background:
              "radial-gradient(circle, rgba(91, 26, 141, 0.1) 0%, transparent 70%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      </Box>
    </Box>
  );
}

