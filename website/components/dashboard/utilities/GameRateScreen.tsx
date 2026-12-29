"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Paper,
  Fade,
  Grow,
  Tabs,
  Tab,
  Button,
} from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { RootState } from "@/redux/store";
import { fetchGameTypeRates } from "@/redux/slices/gameTypeRatesSlice";
import { starlineGameTypeRatesService } from "@/redux/services/starlineGameTypeRatesService";
import { toast } from "react-toastify";
import { DEFAULT_GRADIENT } from "@/constants/gradients";
import { STARLINE_ENABLED } from "@/constants/features";
import { useWhatsAppGroup } from "@/hooks/useWhatsAppGroup";
import { Icon } from "@iconify/react";

interface GameRate {
  title: string;
  rate: string;
  type: string;
}

const PRIMARY_COLOR = "#5B1A8D";
const SUCCESS_COLOR = "#4caf50";

export default function GameRateScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  useAppSelector((state: RootState) => state.gameTypeRates);
  const { isEnabled: whatsappGroupEnabled, openGroup } = useWhatsAppGroup();

  const [gameRates, setGameRates] = useState<GameRate[]>([]);
  const [starlineRates, setStarlineRates] = useState<GameRate[]>([]);
  const [fadeIn, setFadeIn] = useState(false);
  const [ratesLoading, setRatesLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState(0); // 0 = Main, 1 = Starline

  const fetchRates = async () => {
    setRatesLoading(true);
    try {
      // Fetch main and starline rates in parallel (same as app)
      const [mainResult, starlineResult] = await Promise.all([
        dispatch(fetchGameTypeRates()).unwrap().catch(() => null),
        STARLINE_ENABLED
          ? starlineGameTypeRatesService.getStarlineGameTypeRates().catch(() => [])
          : Promise.resolve([]),
      ]);

      const mainList = Array.isArray(mainResult) ? mainResult : [];
      const starlineList = Array.isArray(starlineResult) ? starlineResult : [];

      // Main API: format and classify (same as app - mainMarket "1" = General, starline "1" = Start Line)
      const formattedMain = mainList.map((rate: any) => ({
        title: rate.gameType || rate.name || "",
        rate: `1 Rs KA ${rate.multiplyBy ?? 0} Rs`,
        type:
          rate.mainMarket === "1"
            ? "General"
            : rate.starline === "1"
              ? "Start Line"
              : "General",
      })).filter((r) => r.title);

      const generalRates = formattedMain.filter((r) => r.type === "General");
      const fromMainStarline = formattedMain.filter((r) => r.type === "Start Line");

      // Starline: dedicated API first, else fallback to main's Start Line
      const starlineRatesData =
        starlineList.length > 0
          ? starlineList
              .map((rate: any) => ({
                title: rate.gameType || rate.name || "",
                rate: `1 Rs KA ${rate.multiplyBy ?? 0} Rs`,
                type: "Start Line",
              }))
              .filter((r: any) => r.title)
          : fromMainStarline;

      setGameRates(generalRates);
      setStarlineRates(starlineRatesData);
    } catch (error) {
      console.error("Error fetching game rates:", error);
      toast.error("Failed to load game rates. Please try again.");
      setGameRates([]);
      setStarlineRates([]);
    } finally {
      setRatesLoading(false);
    }
  };

  // Fetch game type rates from API
  useEffect(() => {
    fetchRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Trigger fade-in animation after data loads
  useEffect(() => {
    if (!ratesLoading && (gameRates.length > 0 || starlineRates.length > 0)) {
      setFadeIn(true);
    }
  }, [ratesLoading, gameRates, starlineRates]);

  const handleBack = () => {
    router.back();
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
          maxWidth: 425,
          width: "100%",
          minHeight: "100vh",
          position: "relative",
          bgcolor: "#fff",
          borderLeft: "1px solid #e3f2fd",
          borderRight: "1px solid #e3f2fd",
          overflow: "hidden",
          pt: 7,
        }}
      >
        {/* Decorative circles */}
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: PRIMARY_COLOR,
            opacity: 0.08,
            bottom: 60,
            left: -80,
            zIndex: 0,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: 200,
            height: 200,
            borderRadius: "50%",
            bgcolor: PRIMARY_COLOR,
            opacity: 0.08,
            bottom: -20,
            right: -90,
            zIndex: 0,
          }}
        />

        {/* App Bar */}
        <GameAppBar
          title="GAME RATES"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          backgroundColor={PRIMARY_COLOR}
        />

        {/* Main Content */}
        <Fade in={fadeIn} timeout={600}>
          <Box sx={{ position: "relative", zIndex: 1, flex: 1 }}>
            {ratesLoading ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "400px",
                  gap: 2,
                }}
              >
                <CircularProgress
                  size={48}
                  sx={{ color: PRIMARY_COLOR }}
                />
                <Typography
                  sx={{
                    fontSize: "0.875rem",
                    color: "#666",
                  }}
                >
                  Loading game rates...
                </Typography>
              </Box>
            ) : (
              <Container
                maxWidth={false}
                sx={{
                  px: 1.75,
                  pt: 2,
                  pb: 5,
                }}
              >
                {/* Tab Row - Main | Starline, Starline replaced by the group link */}
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                  <Tabs
                    value={currentTab}
                    onChange={(_, v) => setCurrentTab(v)}
                    sx={{
                      minHeight: 44,
                      "& .MuiTab-root": { fontWeight: 700, textTransform: "none", fontSize: "1rem" },
                      "& .Mui-selected": { color: PRIMARY_COLOR },
                      "& .MuiTabs-indicator": { bgcolor: PRIMARY_COLOR, height: 3 },
                    }}
                  >
                    <Tab label="Main" />
                    {STARLINE_ENABLED && <Tab label="Starline" />}
                  </Tabs>

                  {!STARLINE_ENABLED && whatsappGroupEnabled && (
                    <Button
                      variant="contained"
                      startIcon={<Icon icon="mdi:whatsapp" width={20} height={20} />}
                      onClick={openGroup}
                      sx={{
                        bgcolor: "#25D366",
                        color: "#fff",
                        borderRadius: 2,
                        textTransform: "none",
                        fontWeight: 700,
                        "&:hover": { bgcolor: "#1da851" },
                      }}
                    >
                      Whatsapp Group
                    </Button>
                  )}
                </Box>

                {/* Tab 0: Main - Game Win Ratio for All Bids */}
                {currentTab === 0 && (
                  <>
                    <Box
                      sx={{
                        background: DEFAULT_GRADIENT,
                        borderRadius: 1,
                        py: 1.25,
                        px: 2,
                        mb: 1.25,
                        textAlign: "center",
                      }}
                    >
                      <Typography sx={{ color: "#fff", fontSize: "1rem", fontWeight: 700 }}>
                        Game Win Ratio for All Bids
                      </Typography>
                    </Box>
                    {gameRates.length > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {gameRates.map((rate, index) => (
                          <Grow
                            key={`general-${index}-${rate.title}`}
                            in={fadeIn}
                            timeout={400}
                            style={{ transformOrigin: "center top", transitionDelay: `${index * 80}ms` }}
                          >
                            <Paper
                              elevation={2}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                borderRadius: 1,
                                px: 2,
                                py: 1,
                                bgcolor: "#fff",
                                boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
                                "&:hover": { boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.15)" },
                              }}
                            >
                              <Box
                                sx={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  bgcolor: PRIMARY_COLOR,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  mr: 1.5,
                                  flexShrink: 0,
                                }}
                              >
                                <Typography sx={{ color: "#fff", fontSize: "0.875rem", fontWeight: 700 }}>
                                  {index + 1}
                                </Typography>
                              </Box>
                              <Typography sx={{ fontSize: "1rem", fontWeight: 600, color: "#333", flex: 1 }}>
                                {rate.title}
                              </Typography>
                              <Typography sx={{ fontSize: "0.875rem", fontWeight: 700, color: SUCCESS_COLOR }}>
                                {rate.rate}
                              </Typography>
                            </Paper>
                          </Grow>
                        ))}
                      </Box>
                    ) : (
                      <Typography sx={{ textAlign: "center", color: "#999", py: 4 }}>
                        No game rates available
                      </Typography>
                    )}
                  </>
                )}

                {/* Tab 1: Starline - King Starline Game Win Ratio */}
                {STARLINE_ENABLED && currentTab === 1 && (
                  <>
                    <Box
                      sx={{
                        background: DEFAULT_GRADIENT,
                        borderRadius: 1,
                        py: 1.25,
                        px: 2,
                        mb: 1.25,
                        textAlign: "center",
                      }}
                    >
                      <Typography sx={{ color: "#fff", fontSize: "1rem", fontWeight: 700 }}>
                        King Starline Game Win Ratio
                      </Typography>
                    </Box>
                    {starlineRates.length > 0 ? (
                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {starlineRates.map((rate, index) => (
                          <Grow
                            key={`starline-${index}-${rate.title}`}
                            in={fadeIn}
                            timeout={400}
                            style={{ transformOrigin: "center top", transitionDelay: `${index * 80}ms` }}
                          >
                            <Paper
                              elevation={2}
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                borderRadius: 1,
                                px: 2,
                                py: 1,
                                bgcolor: "#fff",
                                boxShadow: "0px 1px 2px rgba(0, 0, 0, 0.1)",
                                "&:hover": { boxShadow: "0px 2px 4px rgba(0, 0, 0, 0.15)" },
                              }}
                            >
                              <Box
                                sx={{
                                  width: 30,
                                  height: 30,
                                  borderRadius: "50%",
                                  bgcolor: PRIMARY_COLOR,
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  mr: 1.5,
                                  flexShrink: 0,
                                }}
                              >
                                <Typography sx={{ color: "#fff", fontSize: "0.875rem", fontWeight: 700 }}>
                                  {index + 1}
                                </Typography>
                              </Box>
                              <Typography sx={{ fontSize: "1rem", fontWeight: 600, color: "#333", flex: 1 }}>
                                {rate.title}
                              </Typography>
                              <Typography sx={{ fontSize: "0.875rem", fontWeight: 700, color: SUCCESS_COLOR }}>
                                {rate.rate}
                              </Typography>
                            </Paper>
                          </Grow>
                        ))}
                      </Box>
                    ) : (
                      <Typography sx={{ textAlign: "center", color: "#999", py: 4 }}>
                        No starline rates available
                      </Typography>
                    )}
                  </>
                )}
              </Container>
            )}
          </Box>
        </Fade>
      </Box>
    </Box>
  );
}
