"use client";

import { Box, Container, Link as MuiLink, Typography } from "@mui/material";
import NextLink from "next/link";

const NAVY = "#12082a";
const INDIGO = "#1a237e";
const ORANGE = "#FD8D14";
const GOLD = "#f4c056";

const FOOTER_LINKS = [
  { label: "About", href: "/#disclaimer" },
  { label: "Contact Us", href: "/#contact-section" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Age Verification", href: "/age-verification" },
  { label: "Chart", href: "/chart" },
  { label: "Login", href: "/login" },
];

export default function LandingFooter() {
  return (
    <Box component="footer">
      <Box
        sx={{
          bgcolor: NAVY,
          py: { xs: 4, sm: 5, md: 6 },
          px: 2,
          textAlign: "center",
        }}
      >
        <Typography
          component="p"
          sx={{
            fontWeight: 800,
            fontStyle: "italic",
            letterSpacing: { xs: 1, md: 2 },
            fontSize: { xs: "1.35rem", sm: "1.85rem", md: "2.35rem" },
            lineHeight: 1.2,
            color: "#fff",
          }}
        >
          RUPA{" "}
          <Box
            component="span"
            sx={{
              color: ORANGE,
              textShadow: "0 0 18px rgba(253, 141, 20, 0.55)",
            }}
          >
            999
          </Box>
        </Typography>

        <Box
          sx={{
            width: { xs: 120, sm: 180, md: 220 },
            height: 2,
            mx: "auto",
            mt: 1.5,
            mb: 1.75,
            background: `linear-gradient(90deg, transparent, ${ORANGE}, transparent)`,
          }}
        />

        <Typography
          sx={{
            color: GOLD,
            fontWeight: 700,
            letterSpacing: { xs: 1.5, md: 3 },
            fontSize: { xs: "0.68rem", sm: "0.8rem", md: "0.9rem" },
            textTransform: "uppercase",
          }}
        >
          ✦ Fastest • Trusted • Live-Result ✦
        </Typography>
      </Box>

      <Box
        sx={{
          height: { xs: 3, md: 4 },
          background: `linear-gradient(90deg, ${ORANGE} 0%, #e91e63 35%, ${INDIGO} 70%, #26c6da 100%)`,
        }}
      />

      <Box
        sx={{
          background: `linear-gradient(180deg, ${ORANGE} 0%, #4B0082 52%, ${INDIGO} 100%)`,
          py: { xs: 2.5, sm: 3 },
          px: 2,
          textAlign: "center",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            sx={{
              color: "#fff",
              fontWeight: 700,
              fontSize: { xs: "0.85rem", sm: "0.95rem" },
            }}
          >
            All Rights Reserved ©
          </Typography>
          <Typography
            sx={{
              color: "#fff",
              fontWeight: 600,
              fontSize: { xs: "0.8rem", sm: "0.9rem" },
              mb: 1.5,
            }}
          >
            (2024-2026)
          </Typography>

          <Box
            sx={{
              width: "100%",
              maxWidth: 640,
              height: "1px",
              bgcolor: "rgba(255, 255, 255, 0.35)",
              mx: "auto",
              mb: 1.5,
            }}
          />

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              alignItems: "center",
              gap: { xs: 0.5, sm: 0.75 },
              rowGap: 0.75,
            }}
          >
            {FOOTER_LINKS.map((item, index) => (
              <Box
                key={item.label}
                sx={{ display: "flex", alignItems: "center", gap: { xs: 0.5, sm: 0.75 } }}
              >
                <MuiLink
                  component={NextLink}
                  href={item.href}
                  underline="hover"
                  sx={{
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: { xs: "0.72rem", sm: "0.82rem", md: "0.9rem" },
                    px: { xs: 0.4, sm: 0.6 },
                    whiteSpace: "nowrap",
                    "&:hover": { color: ORANGE },
                  }}
                >
                  {item.label}
                </MuiLink>
                {index < FOOTER_LINKS.length - 1 && (
                  <Typography
                    component="span"
                    sx={{
                      color: "rgba(255, 255, 255, 0.55)",
                      fontWeight: 600,
                      display: { xs: "none", sm: "inline" },
                    }}
                  >
                    |
                  </Typography>
                )}
              </Box>
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
