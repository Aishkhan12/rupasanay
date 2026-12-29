"use client";

import React, { useEffect } from "react";
import { Box, Button, Typography } from "@mui/material";
import { Icon } from "@iconify/react";
import MobileLayout from "@/components/MobileLayout";

const PRIMARY = "#5B1A8D";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application error:", error);
  }, [error]);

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
          {/* Error Icon */}
          <Box
            sx={{
              mb: 3,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Icon
              icon="mdi:alert-outline"
              width={120}
              height={120}
              style={{ color: "#d32f2f" }}
            />
          </Box>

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
            Something went wrong!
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
            {error.message || "An unexpected error occurred. Please try again."}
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
              onClick={reset}
              startIcon={<Icon icon="mdi:refresh" width={20} height={20} />}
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
              Try Again
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={() => window.location.href = "/"}
              startIcon={<Icon icon="mdi:home" width={20} height={20} />}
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
              Go to Home
            </Button>
          </Box>

          {/* Error Details (Development Only) */}
          {process.env.NODE_ENV === "development" && error.digest && (
            <Box
              sx={{
                mt: 4,
                p: 2,
                bgcolor: "#f5f5f5",
                borderRadius: 2,
                maxWidth: 300,
                width: "100%",
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontSize: "0.75rem",
                  color: "#999",
                  display: "block",
                  mb: 0.5,
                }}
              >
                Error ID: {error.digest}
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </MobileLayout>
  );
}

