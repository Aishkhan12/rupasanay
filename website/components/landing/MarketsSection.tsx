"use client";

import { useEffect, useMemo, useRef } from "react";
import { Box, Container, Typography } from "@mui/material";
import gsap from "gsap";
import { useAppSelector } from "@/redux/hooks";
import type { RootState } from "@/redux/store";
import { isMarketHidden } from "@/utils/marketAccess";
import { sectionTitleSx } from "./constants";
import MarketCard from "./MarketCard";

export default function MarketsSection() {
  const { allMarketList, loading: marketsLoading } = useAppSelector(
    (state: RootState) => state.markets
  );
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  const visibleMarkets = useMemo(
    () => (allMarketList || []).filter((market) => !isMarketHidden(market)),
    [allMarketList]
  );

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (cardsRef.current.length) {
        gsap.from(cardsRef.current.filter(Boolean), {
          y: 40,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          stagger: 0.08,
          delay: 0.2,
        });
      }
    });

    return () => ctx.revert();
  }, [visibleMarkets]);

  return (
    <Container
      component="section"
      maxWidth="lg"
      sx={{ px: { xs: 2, sm: 3, md: 4 } }}
    >
      <Box
        sx={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mt: { xs: 4, md: 6 },
          mb: { xs: 3, md: 4 },
        }}
      >
        <Typography
          variant="h2"
          component="h2"
          sx={{ ...sectionTitleSx, textAlign: "center" }}
        >
          All Markets
        </Typography>
      </Box>

      <Box sx={{ mb: { xs: 4, md: 6 }, pb: { xs: 4, md: 6 } }}>
        {marketsLoading ? (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography>Loading markets...</Typography>
          </Box>
        ) : visibleMarkets.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography>No markets available</Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(2, 1fr)",
                lg: "repeat(3, 1fr)",
              },
              gap: { xs: 2, sm: 2.5, md: 2.5, lg: 3 },
            }}
          >
            {visibleMarkets.map((market, index) => (
              <MarketCard
                key={market._id || market.id}
                market={market}
                ref={(el) => {
                  cardsRef.current[index] = el;
                }}
              />
            ))}
          </Box>
        )}
      </Box>
    </Container>
  );
}
