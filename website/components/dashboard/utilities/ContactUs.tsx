"use client";

import React, { useEffect } from "react";
import { Box, Container, Typography, Button } from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchHelpSupportList } from "@/redux/slices/helpSupportSlice";

const PRIMARY = "#6B2C91";
const SECONDARY = "#5B1A8D";
const WHATSAPP_GREEN = "#25D366";
const FALLBACK_NUMBER = "9337347390";
const FALLBACK_TIME = "10:00 AM - 10:00 PM";

const toDigits = (value?: string) => (value || "").replace(/\D/g, "");

const toTenDigitNumber = (value?: string, fallback = FALLBACK_NUMBER) => {
  const digits = toDigits(value);
  if (digits.length === 10) return digits;
  if (digits.startsWith("91") && digits.length >= 12) return digits.slice(-10);
  return toDigits(fallback) || FALLBACK_NUMBER;
};

const formatCallDisplay = (value?: string) => {
  const ten = toTenDigitNumber(value);
  return `+91 ${ten}`;
};

export default function ContactUs() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { helpSupportList } = useAppSelector((state) => state.helpSupport);

  useEffect(() => {
    dispatch(fetchHelpSupportList());
  }, [dispatch]);

  const supportTime = helpSupportList?.supportTime || FALLBACK_TIME;
  const supportNumber = toTenDigitNumber(
    helpSupportList?.supportNumber || helpSupportList?.phoneNumber
  );
  const whatsappNumber = toTenDigitNumber(
    helpSupportList?.whatsappNumber || helpSupportList?.supportNumber
  );
  const showWhatsApp = helpSupportList?.whatsappEnable !== "Disable";

  const handleBack = () => router.back();

  const handleCall = () => {
    window.open(`tel:+91${supportNumber}`, "_self");
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/91${whatsappNumber}`, "_blank");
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
          minHeight: "100vh",
          pt: { xs: 8, sm: 9 },
          pb: { xs: 6, sm: 7 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
          overflow: "hidden",
          background: "linear-gradient(180deg, #f4eefb 0%, #f7f7f9 42%, #fff 100%)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 90,
            right: -90,
            width: 220,
            height: 220,
            borderRadius: "50%",
            bgcolor: "rgba(107, 44, 145, 0.08)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 40,
            left: -80,
            width: 240,
            height: 240,
            borderRadius: "50%",
            bgcolor: "rgba(107, 44, 145, 0.06)",
            pointerEvents: "none",
          }}
        />

        <GameAppBar
          title="CONTACT US"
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
            px: 2.25,
            py: 3,
            position: "relative",
            zIndex: 1,
          }}
        >
          <Box
            sx={{
              bgcolor: "#fff",
              borderRadius: 3,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              px: 2,
              py: 2,
              display: "flex",
              alignItems: "center",
              gap: 1.75,
              mb: 2,
            }}
          >
            <Icon
              icon="mdi:clock-outline"
              width={28}
              height={28}
              style={{ color: "#9aa3b2", flexShrink: 0 }}
            />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ color: "#9aa3b2", fontSize: "0.82rem", mb: 0.35 }}>
                Support Time
              </Typography>
              <Typography sx={{ fontWeight: 800, color: "#171717", fontSize: "1.02rem" }}>
                {supportTime}
              </Typography>
            </Box>
          </Box>

          <Button
            onClick={handleCall}
            sx={{
              width: "100%",
              bgcolor: SECONDARY,
              borderRadius: 3,
              boxShadow: "0 10px 24px rgba(91,26,141,0.28)",
              px: 2,
              py: 1.6,
              mb: 2,
              justifyContent: "flex-start",
              textTransform: "none",
              color: "#fff",
              gap: 1.5,
              "&:hover": { bgcolor: PRIMARY },
            }}
          >
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.16)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Icon icon="mdi:phone-outline" width={24} height={24} />
            </Box>
            <Box sx={{ flex: 1, textAlign: "left" }}>
              <Typography sx={{ color: "rgba(255,255,255,0.8)", fontSize: "0.82rem", mb: 0.3 }}>
                Support Number
              </Typography>
              <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", lineHeight: 1.2 }}>
                {formatCallDisplay(supportNumber)}
              </Typography>
            </Box>
            <Icon icon="mdi:chevron-right" width={24} height={24} />
          </Button>

          {showWhatsApp && (
            <Button
              onClick={handleWhatsApp}
              sx={{
                width: "100%",
                bgcolor: WHATSAPP_GREEN,
                borderRadius: 3,
                boxShadow: "0 10px 24px rgba(37,211,102,0.28)",
                px: 2,
                py: 1.6,
                justifyContent: "flex-start",
                textTransform: "none",
                color: "#fff",
                gap: 1.5,
                "&:hover": { bgcolor: "#20BA5A" },
              }}
            >
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: "50%",
                  bgcolor: "rgba(255,255,255,0.18)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Icon icon="mdi:whatsapp" width={26} height={26} />
              </Box>
              <Box sx={{ flex: 1, textAlign: "left" }}>
                <Typography sx={{ color: "rgba(255,255,255,0.9)", fontSize: "0.82rem", mb: 0.3 }}>
                  WhatsApp Support
                </Typography>
                <Typography sx={{ fontWeight: 800, fontSize: "1.05rem", lineHeight: 1.2 }}>
                  {whatsappNumber}
                </Typography>
              </Box>
              <Icon icon="mdi:chevron-right" width={24} height={24} />
            </Button>
          )}
        </Container>
      </Box>
    </Box>
  );
}
