"use client";

import React, { useEffect, useMemo } from "react";
import { Box, Container, Typography, Button, CircularProgress } from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchMarketsList } from "@/redux/slices/marketsSlice";
import type { Market } from "@/redux/services/marketsService";

const PRIMARY = "#6B2C91";
const PRIMARY_LIGHT = "#8141b1";
const PANA_BLUE = "#4457c4";

export default function ChartList() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { marketsList, loading } = useAppSelector((state) => state.markets);

  useEffect(() => {
    dispatch(fetchMarketsList());
  }, [dispatch]);

  const handleBack = () => {
    if (typeof window !== "undefined") {
      window.history.back();
    }
  };

  const handleJodiClick = (market: Market) => {
    const marketId = market?._id ?? market?.id;
    if (!marketId) return;
    const name = market.name || "market";
    const marketName = encodeURIComponent(name);
    router.push(`/chart/${marketName}/jodi-chart?marketId=${marketId}`);
  };

  const handlePanaClick = (market: Market) => {
    const marketId = market?._id ?? market?.id;
    if (!marketId) return;
    const name = market.name || "market";
    const marketName = encodeURIComponent(name);
    router.push(`/chart/${marketName}/pana-chart?marketId=${marketId}`);
  };

  const hasMarkets = useMemo(() => marketsList && marketsList.length > 0, [marketsList]);
  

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
          pb: { xs: 6, sm: 7 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
          background: "linear-gradient(180deg, #efe6f8 0%, #ffffff 45%)",
        }}
      >
        <GameAppBar
          title="CHARTS"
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
            pt: 2.5,
            pb: 4,
          }}
        >
          {/* Table Header */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1.3fr 0.9fr 0.9fr",
              alignItems: "center",
              bgcolor: PRIMARY,
              color: "#fff",
              borderRadius: 2.5,
              px: 2,
              py: 1.3,
              boxShadow: "0 10px 24px rgba(107,44,145,0.25)",
              mb: 1.5,
            }}
          >
            <Typography sx={{ fontWeight: 800, fontSize: "0.95rem" }}>
              Game Name
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "0.9rem",
                textAlign: "center",
              }}
            >
              Jodi
            </Typography>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: "0.9rem",
                textAlign: "center",
              }}
            >
              Pana
            </Typography>
          </Box>

          {/* Rows */}
          <Box
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              boxShadow: "0 10px 26px rgba(0,0,0,0.08)",
              backgroundColor: "#fff",
            }}
          >
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: 6,
                }}
              >
                <CircularProgress size={28} />
              </Box>
            ) : !hasMarkets ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: 4,
                  color: "#6b6282",
                  fontWeight: 600,
                }}
              >
                No markets available
              </Box>
            ) : (
              marketsList.map((market: Market, idx: number) => {
                const marketKey: React.Key =
                  market._id ?? market.id ?? market.name ?? idx;
                return (
                <Box
                  key={marketKey}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "1.3fr 0.9fr 0.9fr",
                    alignItems: "center",
                    px: 1.5,
                    py: 1.15,
                    bgcolor: idx % 2 === 0 ? "#ffffff" : "#f8f6ff",
                    borderBottom:
                      idx === marketsList.length - 1 ? "none" : "1px solid #e6e2f2",
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: "0.95rem",
                      color: "#3a2b4f",
                    }}
                  >
                    {market.name || "Unknown Market"}
                  </Typography>

                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Button
                      onClick={() => handleJodiClick(market)}
                      disabled={!(market?._id || market?.id)}
                      sx={{
                        minWidth: 78,
                        px: 2.5,
                        borderRadius: 999,
                        bgcolor: PRIMARY,
                        color: "#fff",
                        fontWeight: 800,
                        textTransform: "none",
                        boxShadow: "0 8px 18px rgba(107,44,145,0.25)",
                        "&:hover": { bgcolor: PRIMARY_LIGHT },
                        opacity: market?._id || market?.id ? 1 : 0.5,
                      }}
                    >
                      Jodi
                    </Button>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <Button
                      onClick={() => handlePanaClick(market)}
                      disabled={!(market?._id || market?.id)}
                      sx={{
                        minWidth: 78,
                        px: 2.5,
                        borderRadius: 999,
                        bgcolor: PANA_BLUE,
                        color: "#fff",
                        fontWeight: 800,
                        textTransform: "none",
                        boxShadow: "0 8px 18px rgba(68,87,196,0.25)",
                        "&:hover": { bgcolor: "#3a4db8" },
                        opacity: market?._id || market?.id ? 1 : 0.5,
                      }}
                    >
                      Pana
                    </Button>
                  </Box>
                </Box>
                );
              })
            )}
          </Box>
        </Container>

        {/* Subtle background accents */}
        <Box
          sx={{
            position: "absolute",
            top: 70,
            left: -80,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(107,44,145,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 40,
            right: -90,
            width: 240,
            height: 240,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(68,87,196,0.12) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />
      </Box>
    </Box>
  );
}

