"use client";

import React from "react";
import { Box, Button, Typography } from "@mui/material";
import { Icon } from "@iconify/react";

const PRIMARY = "#5B1A8D";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html>
      <body>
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
                icon="mdi:alert-circle"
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
              Application Error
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
              A critical error occurred. Please refresh the page or contact support.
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
          </Box>
        </Box>
      </body>
    </html>
  );
}

