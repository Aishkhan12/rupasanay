"use client";

import { Box, Button, Container, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import LandingFooter from "@/components/LandingFooter";
import DisclaimerSection from "@/components/DisclaimerSection";
import LandingHeader from "@/components/landing/LandingHeader";
import { LANDING_NAVY, LANDING_ORANGE } from "@/components/landing/constants";

export type LegalSection =
  | { type: "divider" }
  | { type: "section"; heading: string; body: string };

type LegalContentPageProps = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

const introSx = {
  color: "#555",
  fontSize: { xs: "0.9rem", sm: "1.02rem", md: "1.1rem", lg: "1.15rem" },
  lineHeight: { xs: 1.7, md: 1.85 },
  mb: { xs: 3, sm: 3.5, md: 4.5 },
  px: { xs: 0.5, sm: 1 },
  wordBreak: "break-word",
} as const;

const headingSx = {
  color: "#222",
  fontWeight: 800,
  fontSize: { xs: "1rem", sm: "1.15rem", md: "1.3rem", lg: "1.4rem" },
  mb: { xs: 1, md: 1.25 },
  px: { xs: 0.5, sm: 1 },
  wordBreak: "break-word",
} as const;

const bodySx = {
  color: "#555",
  fontSize: { xs: "0.88rem", sm: "0.97rem", md: "1.05rem", lg: "1.08rem" },
  lineHeight: { xs: 1.75, md: 1.9 },
  mb: { xs: 3, sm: 3.5, md: 4.5 },
  px: { xs: 0.5, sm: 1 },
  wordBreak: "break-word",
} as const;

export default function LegalContentPage({
  title,
  intro,
  sections,
}: LegalContentPageProps) {
  const router = useRouter();

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        width: "100%",
        maxWidth: "100vw",
        bgcolor: "#fff",
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
      }}
    >
      <LandingHeader />

      <Box
        component="main"
        sx={{
          flex: 1,
          width: "100%",
          py: { xs: 3, sm: 4.5, md: 6, lg: 8 },
          px: { xs: 1.5, sm: 3, md: 4, lg: 6 },
          textAlign: "center",
        }}
      >
        <Container
          maxWidth="md"
          sx={{
            width: "100%",
            maxWidth: { xs: "100%", md: 860, lg: 920 },
            px: { xs: 0, sm: 2 },
          }}
        >
          <Typography
            component="h1"
            sx={{
              fontWeight: 900,
              fontSize: {
                xs: "1.35rem",
                sm: "1.85rem",
                md: "2.4rem",
                lg: "2.75rem",
              },
              lineHeight: 1.3,
              color: LANDING_ORANGE,
              textShadow: "0 2px 6px rgba(26, 35, 126, 0.28)",
              mb: { xs: 1.5, md: 2 },
              px: { xs: 0.5, sm: 1 },
              whiteSpace: "normal",
              wordBreak: "break-word",
            }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              width: "100%",
              height: "1px",
              bgcolor: "rgba(0, 0, 0, 0.22)",
              mb: { xs: 2.5, sm: 3, md: 4 },
            }}
          />

          <Typography sx={introSx}>{intro}</Typography>

          {sections.map((section, index) =>
            section.type === "divider" ? (
              <Box
                key={`divider-${index}`}
                sx={{
                  width: "100%",
                  height: "1px",
                  bgcolor: "rgba(0, 0, 0, 0.22)",
                  my: { xs: 2.5, sm: 3, md: 4 },
                }}
              />
            ) : (
              <Box key={section.heading}>
                <Typography component="h2" sx={headingSx}>
                  {section.heading}
                </Typography>
                <Typography sx={bodySx}>{section.body}</Typography>
              </Box>
            )
          )}

          <Button
            variant="contained"
            onClick={() => router.push("/")}
            sx={{
              mt: { xs: 0.5, md: 1.5 },
              mb: { xs: 1, md: 0 },
              width: { xs: "100%", sm: "auto" },
              minWidth: { sm: 240 },
              maxWidth: { xs: "100%", sm: 360 },
              bgcolor: LANDING_NAVY,
              color: "#fff",
              fontWeight: 700,
              textTransform: "none",
              fontSize: { xs: "0.92rem", sm: "1rem", md: "1.05rem" },
              px: { xs: 2, md: 4 },
              py: { xs: 1.15, md: 1.3 },
              borderRadius: 1,
              boxShadow: "none",
              "&:hover": { bgcolor: LANDING_ORANGE, boxShadow: "none" },
            }}
          >
            Back To Home Page
          </Button>
        </Container>
      </Box>

      <DisclaimerSection />
      <LandingFooter />
    </Box>
  );
}
