"use client";

import { Box, Button, Container, Typography } from "@mui/material";
import { Phone as PhoneIcon } from "@mui/icons-material";
import { Icon } from "@iconify/react";
import { useAppSelector } from "@/redux/hooks";
import { downloadApkFile } from "@/redux/utils/downloadApkfile";
import type { RootState } from "@/redux/store";
import {
  APK_FILENAME,
  APK_URL,
  LANDING_NAVY,
  LANDING_ORANGE,
  sectionTitleSx,
} from "./constants";

const contactButtonSx = {
  fontWeight: 700,
  textTransform: "none",
  py: { xs: 1.25, sm: 1.5 },
  fontSize: { xs: "0.95rem", sm: "1rem", md: "1.1rem" },
  borderRadius: 2,
  transition: "all 0.3s ease",
} as const;

export default function ContactSection() {
  const { helpSupportList } = useAppSelector(
    (state: RootState) => state.helpSupport
  );

  return (
    <Box
      component="section"
      id="contact-section"
      sx={{
        background: "linear-gradient(135deg, #ffebee 10%, #e3f2fd 100%)",
        py: { xs: 5, sm: 6, md: 8 },
        px: { xs: 2, sm: 3 },
      }}
    >
      <Container maxWidth="md" sx={{ textAlign: "center" }}>
        <Typography
          variant="h2"
          component="h2"
          sx={{
            ...sectionTitleSx,
            mb: { xs: 3, md: 4 },
            textTransform: "uppercase",
          }}
        >
          Get in Touch
        </Typography>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: { xs: 1.5, sm: 2 },
            maxWidth: { xs: "100%", sm: 400 },
            mx: "auto",
          }}
        >
          <Button
            variant="contained"
            startIcon={
              <Icon
                icon="mdi:whatsapp"
                width={24}
                height={24}
                style={{ fontSize: "1.5rem" }}
              />
            }
            sx={{
              ...contactButtonSx,
              bgcolor: "#25D366",
              color: "#fff",
              boxShadow: "0 4px 12px rgba(37, 211, 102, 0.3)",
              "&:hover": {
                bgcolor: "#20BA5A",
                transform: "translateY(-2px)",
                boxShadow: "0 6px 16px rgba(37, 211, 102, 0.4)",
              },
            }}
            onClick={() =>
              window.open(
                `https://wa.me/${helpSupportList.whatsappNumber}`,
                "_blank"
              )
            }
          >
            WhatsApp
          </Button>
          <Button
            variant="contained"
            startIcon={
              <PhoneIcon sx={{ fontSize: { xs: "1.25rem", md: "1.5rem" } }} />
            }
            sx={{
              ...contactButtonSx,
              bgcolor: LANDING_NAVY,
              color: "#fff",
              boxShadow: "0 4px 12px rgba(26, 35, 126, 0.3)",
              "&:hover": {
                bgcolor: "#283593",
                transform: "translateY(-2px)",
                boxShadow: "0 6px 16px rgba(26, 35, 126, 0.4)",
              },
            }}
            onClick={() =>
              window.open(`tel:${helpSupportList.phoneNumber}`, "_self")
            }
          >
            Call
          </Button>
          <Button
            variant="contained"
            sx={{
              ...contactButtonSx,
              bgcolor: LANDING_ORANGE,
              color: "#fff",
              boxShadow: "0 4px 12px rgba(253, 141, 20, 0.3)",
              "&:hover": {
                bgcolor: LANDING_NAVY,
                transform: "translateY(-2px)",
                boxShadow: "0 6px 16px rgba(253, 141, 20, 0.4)",
              },
            }}
            onClick={() => downloadApkFile(APK_URL, APK_FILENAME)}
          >
            Download App
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
