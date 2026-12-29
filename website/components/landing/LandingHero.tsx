"use client";

import { Box, Button, Typography } from "@mui/material";
import { Icon } from "@iconify/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import bannerImg from "@/assets/images/banner_girl.jpeg";
import { useAppSelector } from "@/redux/hooks";
import { downloadApkFile } from "@/redux/utils/downloadApkfile";
import type { RootState } from "@/redux/store";
import { APK_FILENAME, APK_URL, LANDING_ORANGE } from "./constants";

const FALLBACK_NUMBER = "9337347390";

const toDigits = (value?: string) => (value || "").replace(/\D/g, "");

const toTenDigitNumber = (value?: string, fallback = FALLBACK_NUMBER) => {
  const digits = toDigits(value);
  if (digits.length === 10) return digits;
  if (digits.startsWith("91") && digits.length >= 12) return digits.slice(-10);
  return toDigits(fallback) || FALLBACK_NUMBER;
};

export default function LandingHero() {
  const router = useRouter();
  const { helpSupportList } = useAppSelector(
    (state: RootState) => state.helpSupport
  );

  const whatsappNumber = toTenDigitNumber(
    helpSupportList?.whatsappNumber ||
      helpSupportList?.supportNumber ||
      helpSupportList?.phoneNumber
  );

  const openWhatsApp = (number: string) => {
    window.open(`https://wa.me/91${number}`, "_blank");
  };

  return (
    <Box component="section" sx={{ width: "100%", bgcolor: "#fff" }}>
      <Typography
        sx={{
          display: { xs: "block", md: "none" },
          textAlign: "center",
          fontWeight: 900,
          fontSize: { xs: "1.45rem", sm: "1.7rem" },
          color: "#111",
          py: 1.5,
          px: 2,
          lineHeight: 1.2,
        }}
      >
        Welcome to{" "}
        <Box component="span" sx={{ color: LANDING_ORANGE }}>
          Rupa999
        </Box>
      </Typography>

      <Box sx={{ width: "100%", lineHeight: 0 }}>
        <Image
          src={bannerImg}
          alt="Play Online Matka"
          priority
          sizes="100vw"
          style={{ width: "100%", height: "auto" }}
        />
      </Box>

      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          flexDirection: "column",
          alignItems: "center",
          px: 2.5,
          pt: 2.5,
          pb: 1,
          bgcolor: "#fff",
        }}
      >
        <Button
          variant="contained"
          startIcon={
            <Icon icon="mdi:android" width={22} height={22} />
          }
          onClick={() => downloadApkFile(APK_URL, APK_FILENAME)}
          sx={{
            width: "100%",
            maxWidth: 340,
            bgcolor: LANDING_ORANGE,
            color: "#fff",
            fontWeight: 800,
            textTransform: "none",
            fontSize: "1.05rem",
            py: 1.35,
            borderRadius: 2,
            boxShadow: "0 6px 16px rgba(253, 141, 20, 0.35)",
            "&:hover": { bgcolor: "#e57a0c" },
          }}
        >
          Download App
        </Button>

        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:apple" width={22} height={22} />}
          onClick={() => router.push("/login")}
          sx={{
            width: "100%",
            maxWidth: 340,
            mt: 1.25,
            bgcolor: "#111",
            color: "#fff",
            fontWeight: 800,
            textTransform: "none",
            fontSize: "1.05rem",
            py: 1.35,
            borderRadius: 2,
            whiteSpace: "nowrap",
            boxShadow: "0 6px 16px rgba(0, 0, 0, 0.2)",
            "&:hover": { bgcolor: "#222" },
          }}
        >
          For Apple Users
        </Button>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            maxWidth: 340,
            gap: 1.25,
            my: 2.25,
          }}
        >
          <Box sx={{ flex: 1, borderTop: "1px dashed #d8b56a" }} />
          <Typography
            sx={{
              color: "#c9a227",
              fontWeight: 700,
              fontSize: "0.95rem",
              whiteSpace: "nowrap",
            }}
          >
            Contact Us
          </Typography>
          <Box sx={{ flex: 1, borderTop: "1px dashed #d8b56a" }} />
        </Box>

        <Button
          variant="contained"
          startIcon={<Icon icon="mdi:whatsapp" width={22} height={22} />}
          onClick={() => openWhatsApp(whatsappNumber)}
          sx={{
            width: "100%",
            maxWidth: 340,
            bgcolor: "#25D366",
            color: "#fff",
            fontWeight: 800,
            textTransform: "none",
            fontSize: "1.05rem",
            py: 1.35,
            borderRadius: 2,
            boxShadow: "0 4px 12px rgba(37, 211, 102, 0.3)",
            "&:hover": { bgcolor: "#20BA5A" },
          }}
        >
          {whatsappNumber}
        </Button>
      </Box>
    </Box>
  );
}
