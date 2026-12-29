"use client";

import { Box } from "@mui/material";
import DisclaimerSection from "@/components/DisclaimerSection";
import LandingFooter from "@/components/LandingFooter";
import ContactSection from "@/components/landing/ContactSection";
import FaqSection from "@/components/landing/FaqSection";
import LandingHeader from "@/components/landing/LandingHeader";
import LandingHero from "@/components/landing/LandingHero";
import MarketsSection from "@/components/landing/MarketsSection";
import RateChartSection from "@/components/landing/RateChartSection";
import { useLandingPageData } from "@/components/landing/useLandingPageData";

export default function LandingPage() {
  useLandingPageData();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#fff", position: "relative" }}>
      <LandingHeader />
      <LandingHero />
      <MarketsSection />
      <RateChartSection />
      <FaqSection />
      <DisclaimerSection />
      <ContactSection />
      <LandingFooter />
    </Box>
  );
}
