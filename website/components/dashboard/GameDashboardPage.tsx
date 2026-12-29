"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Fade,
} from "@mui/material";
import { keyframes } from "@mui/system";
import { Icon } from "@iconify/react";

import DashboardAppBar from "./custom/DashboardAppBar";
import DashboardBottomNav from "./custom/DashboardBottomNav";
import MarketListCard from "./MarketListCard";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchAllMarkets } from "@/redux/slices/marketsSlice";
import { fetchAllStarlineMarkets } from "@/redux/slices/starlineMarketSlice";
import { fetchMarqueeMessage } from "@/redux/slices/marqueeMessageSlice";
import { formatTime } from "@/utils/timeUtils";
import { isMarketDisabled, isMarketHidden, GAME_DISABLED_MESSAGE, MARKET_UNAVAILABLE_MESSAGE } from "@/utils/marketAccess";
import { toastWarn } from "@/utils/toast";
import { STARLINE_ENABLED } from "@/constants/features";
import { useWhatsAppGroup } from "@/hooks/useWhatsAppGroup";
import { fetchWhatsappGroup } from "@/redux/slices/whatsappGroupSlice";

const STARLINE_DATA = [
  { id: "SL1", name: "Single Digit", value: "100-200" },
  { id: "SL2", name: "Jodi Digit", value: "300-400" },
  { id: "SL3", name: "Single Pana", value: "500-600" },
  { id: "SL4", name: "Double Pana", value: "700-800" },
];

const MARQUEE_PIXELS_PER_SECOND = 130;

export default function GameDashboardPage() {
  const [bottomNavValue, setBottomNavValue] = useState(2); // Home is selected by default
  const [chartDialogOpen, setChartDialogOpen] = useState(false);
  const [chartMarket, setChartMarket] = useState<{ id?: string; name?: string }>({});
  const chartMarketRef = useRef<{ id?: string; name?: string }>({});
  const [activeSection, setActiveSection] = useState<"MAIN" | "STARLINE">("MAIN");
  const [currentData, setCurrentData] = useState<any[]>([]);

  const router = useRouter();
  const dispatch = useAppDispatch();
  const { allMarketList, loading } = useAppSelector((state) => state.markets);
  const { starlineMarkets, loading: starlineMarketsLoading } = useAppSelector((state) => state.starlineMarket);
  const { marqueeMessage } = useAppSelector((state) => state.marqueeMessage);
  const { isEnabled: whatsappGroupEnabled, openGroup } = useWhatsAppGroup();
  const hasFetchedMarkets = useRef(false);

  // Running strip message animation - driven by the "Mobile Reel" admin setting.
  // Admin can enter one message per line; each line cycles in the strip.
  const messages = useMemo(() => {
    const rawMessage = marqueeMessage?.message;
    if (!rawMessage) return ["Welcome to RUPA999...."];

    const lines = rawMessage
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    return lines.length > 0 ? lines : ["Welcome to RUPA999...."];
  }, [marqueeMessage]);
  const marqueeColor = marqueeMessage?.fontColor || "#d32f2f";
  const [runningIndex, setRunningIndex] = useState(0);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const stripTextRef = useRef<HTMLSpanElement | null>(null);
  const [stripWidths, setStripWidths] = useState({ container: 0, text: 0 });

  // Measure the strip so the message always scrolls at MARQUEE_PIXELS_PER_SECOND,
  // instead of long messages racing past in the same fixed duration.
  useEffect(() => {
    const measure = () => {
      const container = stripRef.current?.offsetWidth || 0;
      const text = stripTextRef.current?.offsetWidth || 0;
      setStripWidths((prev) =>
        prev.container === container && prev.text === text
          ? prev
          : { container, text }
      );
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [messages, runningIndex]);

  const runningKeyframes = useMemo(
    () =>
      keyframes`
        0% { transform: translateX(${stripWidths.container}px); }
        100% { transform: translateX(-${stripWidths.text}px); }
      `,
    [stripWidths]
  );
  const runningDuration = useMemo(() => {
    const distance = stripWidths.container + stripWidths.text;
    return distance > 0 ? distance / MARQUEE_PIXELS_PER_SECOND : 0;
  }, [stripWidths]);

  const handleOpenChart = (marketId: string, marketName: string) => {
    chartMarketRef.current = { id: marketId, name: marketName };
    setChartMarket({ id: marketId, name: marketName });
    setChartDialogOpen(true);
  };

  const handlePlayMarket = (marketId: string, marketName: string, market?: any) => {
    const source = market?.market || market;
    if (isMarketHidden(source) || isMarketDisabled(source) || market?.isActive === false) {
      toastWarn(
        isMarketHidden(source)
          ? MARKET_UNAVAILABLE_MESSAGE
          : GAME_DISABLED_MESSAGE
      );
      return;
    }
    const marketNameEncoded = encodeURIComponent(marketName || "market");
    if (market?.type === "starline") {
      router.push(
        `/game-dashboard/starline-game-select?marketId=${marketId}&marketName=${marketNameEncoded}&isStarline=1`
      );
    } else {
      router.push(
        `/game-dashboard/all-game?marketName=${marketNameEncoded}&marketId=${marketId}`
      );
    }
  };

  useEffect(() => {
    if (hasFetchedMarkets.current) return;
    hasFetchedMarkets.current = true;
    dispatch(fetchAllMarkets());
    if (STARLINE_ENABLED) {
      dispatch(fetchAllStarlineMarkets({ page: 1, limit: 1000 }));
    }
    dispatch(fetchMarqueeMessage());
  }, [dispatch]);

  // Hide = not listed. Disable = listed but unplayable.
  const mainGames = useMemo(() => {
    return (allMarketList || [])
      .filter((market) => !isMarketHidden(market))
      .map((market, index) => ({
        id: (market as any)?._id || index + 1,
        type: "market",
        name: (market as any)?.name?.toUpperCase?.() || (market as any)?.name || "Market",
        openingTime: formatTime((market as any)?.openTime),
        closingTime: formatTime((market as any)?.closeTime),
        isActive: !isMarketDisabled(market),
        disableGame: (market as any)?.disableGame,
        hideOpen: (market as any)?.hideOpen,
        market,
      }));
  }, [allMarketList]);

  // Starline markets as game list (same shape as app)
  const starlineGames = useMemo(() => {
    return (starlineMarkets || []).map((market: any, index: number) => ({
      id: market._id || index + 1,
      type: "starline",
      name: (market?.name ?? "").toUpperCase(),
      openingTime: formatTime(market?.openTime),
      closingTime: formatTime(market?.closeTime),
      isActive: market?.disableGame === "no",
      market,
      latestMarketResult: market?.latestMarketResult,
    }));
  }, [starlineMarkets]);

  // Update current data when section or markets change
  useEffect(() => {
    if (activeSection === "MAIN") {
      setCurrentData(mainGames);
    } else {
      setCurrentData(starlineGames);
    }
  }, [activeSection, mainGames, starlineGames]);

  const handleRefresh = () => {
    dispatch(fetchAllMarkets());
    // Picks up a WhatsApp group link the admin changed since the page loaded
    dispatch(fetchWhatsappGroup());
    if (STARLINE_ENABLED) {
      dispatch(fetchAllStarlineMarkets({ page: 1, limit: 1000 }));
    }
  };

  const handleSectionChange = (section: "MAIN" | "STARLINE") => {
    if (!STARLINE_ENABLED && section !== "MAIN") return;
    if (section === activeSection) return;
    setActiveSection(section);
  };

  return (
    <>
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
          bgcolor: "#f5f5f5",
          pt: 7, // Space for fixed AppBar
          pb: 8, // Space for bottom navigation
        }}
      >
        {/* Top Navigation Bar */}
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1100,
            maxWidth: 425,
            mx: "auto",
            width: "100%",
          }}
        >
          <DashboardAppBar />
        </Box>

        {/* Main Content */}
        <Container maxWidth={false} sx={{ px: 2, py: 2 }}>
          {/* Running strip */}
          <Box
            ref={stripRef}
            sx={{
              overflow: "hidden",
              width: "100%",
              bgcolor: "#fff",
              borderRadius: 1,
              mb: 1.5,
              border: "1px solid #f1f1f1",
            }}
          >
            <Typography
              ref={stripTextRef}
              variant="body1"
              sx={{
                display: "inline-block",
                whiteSpace: "nowrap",
                px: 1.5,
                py: 0.75,
                color: marqueeColor,
                fontWeight: 600,
                visibility: runningDuration > 0 ? "visible" : "hidden",
                animation:
                  runningDuration > 0
                    ? `${runningKeyframes} ${runningDuration}s linear infinite`
                    : "none",
              }}
              onAnimationIteration={() =>
                setRunningIndex((prev) => (prev + 1) % messages.length)
              }
            >
              {messages[runningIndex]}
            </Typography>
          </Box>

          {/* Action Buttons Section */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 1.5,
              mb: 2,
            }}
          >
            {/* Add Money Button */}
            <Button
              onClick={() => router.push("/game-dashboard/add-money")}
              variant="contained"
              startIcon={<Icon icon="mdi:plus" width={20} height={20} />}
              sx={{
                bgcolor: "#4caf50",
                color: "#fff",
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem",
                "&:hover": {
                  bgcolor: "#45a049",
                },
              }}
            >
              Add Money
            </Button>

            {/* Withdrawal Button */}
            <Button
              variant="contained"
              onClick={() => router.push("/game-dashboard/withdraw")}
              startIcon={<Icon icon="mdi:minus" width={20} height={20} />}
              sx={{
                bgcolor: "#f44336",
                color: "#fff",
                //   py: 1.5,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem",
                "&:hover": {
                  bgcolor: "#da190b",
                },
              }}
            >
              Withdrawal
            </Button>

            {/* MAIN Button */}
            <Button
              variant="contained"
              startIcon={<Icon icon="mdi:store" width={20} height={20} />}
              sx={{
                bgcolor: "#6B2C91",
                color: "#fff",
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem",
                opacity: activeSection === "MAIN" ? 1 : 0.7,
                "&:hover": {
                  bgcolor: "#5a2377",
                },
              }}
              onClick={() => handleSectionChange("MAIN")}
            >
              MAIN
            </Button>

            {/* STARLINE Button, replaced by the Whatsapp Group link */}
            {STARLINE_ENABLED ? (
              <Button
                variant={activeSection === "STARLINE" ? "contained" : "outlined"}
                startIcon={
                  <Icon icon="mdi:bell-outline" width={20} height={20} />
                }
                sx={{
                  borderColor: "#6B2C91",
                  color: activeSection === "STARLINE" ? "#fff" : "#6B2C91",
                  bgcolor: activeSection === "STARLINE" ? "#6B2C91" : "#fff",
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  "&:hover": {
                    borderColor: "#5a2377",
                    bgcolor: activeSection === "STARLINE" ? "#5a2377" : "#f3e5f5",
                  },
                }}
                onClick={() => handleSectionChange("STARLINE")}
              >
                STARLINE
              </Button>
            ) : (
              whatsappGroupEnabled && (
                <Button
                  variant="contained"
                  startIcon={<Icon icon="mdi:whatsapp" width={20} height={20} />}
                  sx={{
                    bgcolor: "#25D366",
                    color: "#fff",
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    "&:hover": {
                      bgcolor: "#1da851",
                    },
                  }}
                  onClick={openGroup}
                >
                  Whatsapp Group
                </Button>
              )
            )}
            {/* Refresh */}
            <Button
              variant="outlined"
              startIcon={<Icon icon="mdi:refresh" width={20} height={20} />}
              onClick={handleRefresh}
              sx={{
                gridColumn: "span 2",
                borderColor: "#6B2C91",
                color: "#6B2C91",
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.95rem",
              }}
            >
              Refresh
            </Button>
          </Box>

          {/* Market Cards List */}
          <Fade in timeout={250}>
            <Box>
              {/* Starline top card - same as app (fullPageCard + grid) */}
              {STARLINE_ENABLED && activeSection === "STARLINE" && (
                <Card
                  sx={{
                    mb: 2,
                    bgcolor: "#fff",
                    borderRadius: 1.5,
                    padding: 0.625,
                    boxShadow: "0 1px 6px rgba(0,0,0,0.1)",
                    overflow: "hidden",
                  }}
                >
                  <CardContent sx={{ py: 1, "&:last-child": { pb: 1 } }}>
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                      }}
                    >
                      {STARLINE_DATA.map((session) => (
                        <Box
                          key={session.id}
                          sx={{
                            width: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderRadius: 1,
                            py: 1.25,
                            px: 1.25,
                            gap: 0.375,
                            boxSizing: "border-box",
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: "1rem",
                              fontWeight: 900,
                              color: "#6B2C91",
                              textAlign: "center",
                            }}
                          >
                            {session.name}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: "1rem",
                              fontWeight: 700,
                              color: "#6B2C91",
                              textAlign: "center",
                            }}
                          >
                            {session.value}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              )}

              <MarketListCard
                loading={activeSection === "MAIN" ? loading : starlineMarketsLoading}
                markets={currentData}
                onOpenChart={handleOpenChart}
                onPlayMarket={handlePlayMarket}
                activeSection={activeSection}
              />
            </Box>
          </Fade>
        </Container>
      </Box>

      {/* Bottom Navigation Bar */}
        <DashboardBottomNav
          value={bottomNavValue}
          onHomePress={handleRefresh}
          onChange={(event, newValue) => {
            setBottomNavValue(newValue);
          }}
        />
      </Box>

      {/* Chart Selection Dialog */}
      <Dialog
        open={chartDialogOpen}
        onClose={() => setChartDialogOpen(false)}
        fullWidth
        PaperProps={{
          sx: { maxWidth: "300px", width: "100%", mx: "auto" },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>
          Select Chart Type
        </DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            pt: 1,
          }}
        >
          <Button
            variant="contained"
            fullWidth
            sx={{ fontWeight: 700, textTransform: "uppercase" }}
            onClick={() => {
              const marketId = chartMarketRef.current.id;
              if (!marketId) return;
              const marketName = encodeURIComponent(chartMarketRef.current.name || "market");
              setChartDialogOpen(false);
              router.push(`/chart/${marketName}/jodi-chart?marketId=${marketId}`);
            }}
          >
            Jodi Chart
          </Button>
          <Button
            variant="contained"
            fullWidth
            sx={{
              fontWeight: 700,
              textTransform: "uppercase",
              bgcolor: "#1b3153",
            }}
            onClick={() => {
              const marketId = chartMarketRef.current.id;
              if (!marketId) return;
              const marketName = encodeURIComponent(chartMarketRef.current.name || "market");
              setChartDialogOpen(false);
              router.push(`/chart/${marketName}/pana-chart?marketId=${marketId}`);
            }}
          >
            Pana Chart
          </Button>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
          <Button onClick={() => setChartDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
