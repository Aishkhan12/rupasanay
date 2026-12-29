"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Box, Button, Typography, Container } from "@mui/material";
import { Icon } from "@iconify/react";
import MobileLayout from "@/components/MobileLayout";

const PRIMARY = "#5B1A8D";

export default function NotFound() {
  const router = useRouter();

  const handleGoHome = () => {
    router.push("/");
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <MobileLayout>
      <Box
        sx={{
          width: "100%",
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Box
          sx={{
            maxWidth: 425,
            width: "100%",
            minHeight: "100vh",
            bgcolor: "#fff",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            px: 3,
            py: 4,
          }}
        >
          {/* 404 Icon/Illustration */}
          <Box
            sx={{
              mb: 3,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon
              icon="mdi:alert-circle-outline"
              width={120}
              height={120}
              style={{ color: PRIMARY }}
            />
          </Box>

          {/* Error Code */}
          <Typography
            variant="h1"
            sx={{
              fontSize: "4rem",
              fontWeight: 700,
              color: PRIMARY,
              mb: 1,
            }}
          >
            404
          </Typography>

          {/* Error Title */}
          <Typography
            variant="h5"
            sx={{
              fontSize: "1.5rem",
              fontWeight: 600,
              color: "#333",
              mb: 2,
              textAlign: "center",
            }}
          >
            Page Not Found
          </Typography>

          {/* Error Message */}
          <Typography
            variant="body1"
            sx={{
              fontSize: "1rem",
              color: "#666",
              mb: 4,
              textAlign: "center",
              maxWidth: 300,
            }}
          >
            The page you are looking for doesn&apos;t exist or has been moved.
          </Typography>

          {/* Action Buttons */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              width: "100%",
              maxWidth: 280,
            }}
          >
            <Button
              variant="contained"
              fullWidth
              onClick={handleGoHome}
              startIcon={<Icon icon="mdi:home" width={20} height={20} />}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                py: 1.5,
                fontWeight: 600,
                fontSize: "1rem",
                textTransform: "none",
                "&:hover": {
                  bgcolor: "#4a148c",
                },
              }}
            >
              Go to Home
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={handleGoBack}
              startIcon={<Icon icon="mdi:arrow-left" width={20} height={20} />}
              sx={{
                borderColor: PRIMARY,
                color: PRIMARY,
                borderRadius: 2,
                py: 1.5,
                fontWeight: 600,
                fontSize: "1rem",
                textTransform: "none",
                "&:hover": {
                  borderColor: "#4a148c",
                  bgcolor: "rgba(91, 26, 141, 0.04)",
                },
              }}
            >
              Go Back
            </Button>
          </Box>
        </Box>
      </Box>
    </MobileLayout>
  );
}

