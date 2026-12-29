"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  Container,
  Typography,
  Stack,
  IconButton,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";

const PRIMARY = "#6B2C91";
const SECONDARY = "#5B1A8D";
const DOWNLOAD_LINK = "https://rupa999.com/download";
const SHARE_MESSAGE =
  "Join me on Rupa999 – the best Matka gaming platform. Download the app and start playing!";

export default function ShareWithFriends() {
  const [copied, setCopied] = useState(false);

  const handleBack = () => {
    if (typeof window !== "undefined") {
      window.history.back();
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(DOWNLOAD_LINK);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      alert("Could not copy the link. Please try manually.");
    }
  };

  const shareOnWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(
      `${SHARE_MESSAGE} ${DOWNLOAD_LINK}`
    )}`;
    window.open(url, "_blank");
  };

  const shareViaSMS = () => {
    const url = `sms:?body=${encodeURIComponent(
      `${SHARE_MESSAGE} ${DOWNLOAD_LINK}`
    )}`;
    window.location.href = url;
  };

  const shareNative = async () => {
    const nav = navigator as Navigator & {
      share?: (data: ShareData) => Promise<void>;
      canShare?: (data: ShareData) => boolean;
    };

    const shareData: ShareData = {
      title: "Rupa999",
      text: SHARE_MESSAGE,
      url: DOWNLOAD_LINK,
    };

    if (nav.share && (!nav.canShare || nav.canShare(shareData))) {
      try {
        await nav.share(shareData);
      } catch (error) {
        console.error("Native share cancelled or failed", error);
      }
    } else {
      copyLink();
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f7f5fb",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          pt: { xs: 8, sm: 9 },
          pb: { xs: 5, sm: 6 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
          background: "linear-gradient(180deg, #efe6f8 0%, #ffffff 45%)",
        }}
      >
        <GameAppBar
          title="SHARE WITH FRIEND"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo
          logoText="Rupa999"
          backgroundColor={PRIMARY}
        />

        <Container
          maxWidth={false}
          sx={{
            px: 2,
            py: 3,
          }}
        >
          {/* Invite Card */}
          <Box
            sx={{
              bgcolor: "#fff",
              borderRadius: 3,
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
              p: 3,
              mb: 3,
              textAlign: "center",
            }}
          >
            <Box
              sx={{
                width: 76,
                height: 76,
                borderRadius: "50%",
                bgcolor: "rgba(107,44,145,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mx: "auto",
                mb: 2,
              }}
            >
              <Icon
                icon="mdi:gift-outline"
                width={38}
                height={38}
                style={{ color: PRIMARY }}
              />
            </Box>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: PRIMARY,
                mb: 1,
              }}
            >
              Invite Your Friends
            </Typography>
            <Typography
              sx={{
                color: "#6c6c6c",
                lineHeight: 1.5,
                fontSize: "0.95rem",
              }}
            >
              Share Rupa999 with your friends and help them join the best Matka
              gaming platform. They&apos;ll get the best gaming experience!
            </Typography>
          </Box>

          {/* Copy Link Card */}
          <Box
            sx={{
              bgcolor: "#fff",
              borderRadius: 3,
              boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
              p: 2.5,
              mb: 3,
              border: "1px solid #ebe2f5",
            }}
          >
            <Typography
              sx={{
                color: "#7a7a7a",
                fontWeight: 600,
                mb: 1,
              }}
            >
              Copy Link
            </Typography>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                flexWrap: "wrap",
              }}
            >
              <Typography
                sx={{
                  color: "#4a4a4a",
                  fontSize: "0.95rem",
                  flex: 1,
                  wordBreak: "break-all",
                }}
              >
                {DOWNLOAD_LINK}
              </Typography>
              <Button
                variant="outlined"
                onClick={copyLink}
                startIcon={
                  <Icon icon="mdi:content-copy" width={20} height={20} />
                }
                sx={{
                  borderColor: PRIMARY,
                  color: PRIMARY,
                  fontWeight: 700,
                  textTransform: "none",
                  px: 2.5,
                  borderRadius: 2,
                  "&:hover": {
                    borderColor: SECONDARY,
                    bgcolor: "rgba(107,44,145,0.05)",
                  },
                }}
              >
                {copied ? "Copied!" : "Copy"}
              </Button>
            </Box>
          </Box>

          {/* Share Via */}
          <Box sx={{ mb: 2 }}>
            <Typography
              sx={{
                color: PRIMARY,
                fontWeight: 800,
                fontSize: "1.05rem",
                mb: 2,
              }}
            >
              Share Via
            </Typography>
            <Stack direction="row" spacing={1.25}>
              <Button
                onClick={shareOnWhatsApp}
                sx={{
                  flex: 1,
                  bgcolor: "#1ad05c",
                  color: "#fff",
                  borderRadius: 2,
                  py: 2,
                  flexDirection: "column",
                  gap: 1,
                  boxShadow: "0 8px 20px rgba(26,208,92,0.25)",
                  textTransform: "none",
                  "&:hover": { bgcolor: "#15b54f" },
                }}
              >
                <Icon icon="mdi:whatsapp" width={26} height={26} />
                <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
                  WhatsApp
                </Typography>
              </Button>

              <Button
                onClick={shareViaSMS}
                sx={{
                  flex: 1,
                  bgcolor: PRIMARY,
                  color: "#fff",
                  borderRadius: 2,
                  py: 2,
                  flexDirection: "column",
                  gap: 1,
                  boxShadow: "0 8px 20px rgba(91,26,141,0.25)",
                  textTransform: "none",
                  "&:hover": { bgcolor: SECONDARY },
                }}
              >
                <Icon icon="mdi:message-outline" width={26} height={26} />
                <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
                  SMS
                </Typography>
              </Button>

              <Button
                onClick={shareNative}
                sx={{
                  flex: 1,
                  bgcolor: "#6da5ff",
                  color: "#fff",
                  borderRadius: 2,
                  py: 2,
                  flexDirection: "column",
                  gap: 1,
                  boxShadow: "0 8px 20px rgba(109,165,255,0.25)",
                  textTransform: "none",
                  "&:hover": { bgcolor: "#5b92ee" },
                }}
              >
                <Icon icon="mdi:share-variant" width={26} height={26} />
                <Typography sx={{ fontWeight: 700, fontSize: "0.95rem" }}>
                  More
                </Typography>
              </Button>
            </Stack>
          </Box>

          {/* Benefits Card */}
          <Box
            sx={{
              bgcolor: "#fff",
              borderRadius: 3,
              boxShadow: "0 12px 30px rgba(0,0,0,0.08)",
              p: 3,
              mt: 3,
            }}
          >
            <Typography
              sx={{
                color: PRIMARY,
                fontWeight: 800,
                fontSize: "1.05rem",
                mb: 2,
              }}
            >
              Benefits of Sharing
            </Typography>
            <Stack spacing={1.5}>
              {[
                "Help your friends discover the best gaming platform",
                "Share the excitement of winning big",
                "Build a community of players together",
              ].map((text) => (
                <Box
                  key={text}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <Icon
                    icon="mdi:check-circle"
                    width={22}
                    height={22}
                    style={{ color: "#2fbf71" }}
                  />
                  <Typography sx={{ color: "#4a4a4a", fontSize: "0.95rem" }}>
                    {text}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        </Container>

        {/* Subtle background accents */}
        <Box
          sx={{
            position: "absolute",
            top: 80,
            left: -80,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(107,44,145,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 20,
            right: -60,
            width: 200,
            height: 200,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(107,44,145,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
      </Box>
    </Box>
  );
}
