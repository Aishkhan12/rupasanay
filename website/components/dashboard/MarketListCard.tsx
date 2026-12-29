"use client";

import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Fab,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
} from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { formatTime } from "@/utils/timeUtils";
import { GAME_DISABLED_MESSAGE, isMarketDisabled } from "@/utils/marketAccess";
import { toastWarn } from "@/utils/toast";
import GameDisabledBadge from "@/components/common/GameDisabledBadge";

type Market = {
  _id?: string | number;
  id?: string | number;
  name?: string;
  status?: string;
  openTime?: string | null;
  closeTime?: string | null;
  latestMarketResult?: {
    session?: string;
    numbers?: string;
    result?: string;
  } | string | null;
};

export default function MarketListCard({
  loading,
  markets,
  onOpenChart,
  onPlayMarket,
  activeSection,
}: {
  loading: boolean;
  markets: Market[] | any[];
  onOpenChart: (marketId: string, marketName: string) => void;
  onPlayMarket: (marketId: string, marketName: string, market?: any) => void;
  activeSection?: "MAIN" | "STARLINE";
}) {
  const router = useRouter();
  const [chartModal, setChartModal] = useState<{ id: string; name: string } | null>(null);

  const handleOpenChartModal = (marketId: string, marketName: string) => {
    if (!marketId) return;
    setChartModal({ id: marketId, name: marketName });
    if (onOpenChart) {
      onOpenChart(marketId, marketName);
    }
  };

  const handleJodiChart = () => {
    if (!chartModal?.id) return;
    const encoded = encodeURIComponent(chartModal.name || "market");
    setChartModal(null);
    router.push(`/chart/${encoded}/jodi-chart?marketId=${chartModal.id}`);
  };

  const handlePanaChart = () => {
    if (!chartModal?.id) return;
    const encoded = encodeURIComponent(chartModal.name || "market");
    setChartModal(null);
    router.push(`/chart/${encoded}/pana-chart?marketId=${chartModal.id}`);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
          <CircularProgress size={28} />
        </Box>
      )}

      {!loading && markets.length === 0 && (
        <Typography sx={{ textAlign: "center", color: "#666", py: 2 }}>
          {activeSection === "STARLINE" ? "No starline markets available." : "No markets available."}
        </Typography>
      )}

      {!loading &&
        markets.map((market) => {


          const source = (market as any)?.market || market;
          const isDisabledGame =
            (market as any)?.isActive === false ||
            isMarketDisabled(source) ||
            isMarketDisabled(market);

          const isOpen = (() => {
            if (isDisabledGame) {
              return false;
            }
            const marketType = (market as any)?.type;
            // Starline: market is open when current time is BEFORE starline (openTime)
            if (marketType === "starline") {
              const openTimeValue = (market as any)?.openTime || (market as any)?.openingTime;
              if (!openTimeValue) return true;
              try {
                const moment = require("moment");
                const now = moment();
                let openTime = moment(openTimeValue, "hh:mm A", true);
                if (!openTime.isValid()) openTime = moment(openTimeValue);
                if (!openTime.isValid()) return false;
                openTime.set({ year: now.year(), month: now.month(), date: now.date() });
                return now.isBefore(openTime);
              } catch {
                return false;
              }
            }
            // Main: If no close time provided, keep game always open
            const closeTimeValue = (market as any)?.closeTime || (market as any)?.closingTime;
            if (!closeTimeValue) return true;

            try {
              const moment = require("moment");
              const now = moment();
              const openTime = moment("12:00 AM", "hh:mm A", true);
              const closeTime = moment(closeTimeValue, "hh:mm A", true);

              if (!closeTime.isValid()) return false;
              if (now.isBefore(openTime)) return false;
              return now.isSameOrBefore(closeTime);
            } catch (error) {
              console.error("Error checking market open status:", error);
              return false;
            }
          })();

          const isStarline = (market as any)?.type === "starline";
          const result: string =
            typeof (market as any)?.latestMarketResult === "string"
              ? (market as any)?.latestMarketResult
              : (market as any)?.latestMarketResult?.numbers ||
              (market as any)?.latestMarketResult?.result ||
              (market as any)?.market?.latestMarketResult?.result ||
              (isStarline ? "***-*" : "***_**_***");

          const marketId = (() => {
            const rawId = market._id ?? market.id ?? "";
            return typeof rawId === "number" ? String(rawId) : (rawId as string);
          })();
          const marketName = (market as any)?.name || (market as any)?.market?.name || "market";
          const openTimeValue = (market as any)?.openTime || (market as any)?.openingTime;
          const closeTimeValue = (market as any)?.closeTime || (market as any)?.closingTime;

          const handlePlay = () => {
            if (isDisabledGame) {
              toastWarn(GAME_DISABLED_MESSAGE);
              return;
            }
            if (!marketId || !isOpen) return;
            try {
              localStorage.setItem("selectedMarket", JSON.stringify(market));
            } catch {
              // ignore storage failures
            }
            onPlayMarket(marketId, marketName, market);
          };

          return (
            <Paper
              key={marketId || marketName}
              sx={{
                borderRadius: isStarline ? 2.25 : 2.5,
                boxShadow: isStarline ? "0 2px 4px rgba(0,0,0,0.15)" : "0 2px 8px rgba(0,0,0,0.1)",
                bgcolor: isDisabledGame ? "#f4f4f4" : isStarline ? "#faf7f7" : "#fff",
                padding: 0,
                marginBottom: isStarline ? 1.25 : 0,
                opacity: isDisabledGame ? 0.92 : 1,
                border: isDisabledGame ? "1px solid #cfd8dc" : "1px solid transparent",
                overflow: "hidden",
              }}
            >
              <Box sx={{ padding: 0 }}>
                {/* Main Content Area - same as app GameCard */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    py: 1.25,
                    px: 1.75,
                  }}
                >
                  {/* Left: Name + Result (app style) */}
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.75 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 700,
                        fontSize: isStarline ? "0.875rem" : { xs: "0.95rem", sm: "1rem" },
                        color: isDisabledGame ? "#616161" : "#000",
                        textTransform: "uppercase",
                        lineHeight: 1.2,
                      }}
                    >
                      {market.name || "N/A"}
                    </Typography>
                    {isDisabledGame && <GameDisabledBadge compact />}
                    </Box>
                    <Typography
                      sx={{
                        mt: 0.5,
                        color: "#d32f2f",
                        fontWeight: 700,
                        fontSize: isStarline ? "0.75rem" : { xs: "0.85rem", sm: "0.95rem" },
                        letterSpacing: 0.5,
                      }}
                    >
                      {result}
                    </Typography>
                  </Box>

                  {/* Center/Right: Time (starline = single line, main = open/close) */}
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      flexShrink: 0,
                    }}
                  >
                    <Box sx={{ textAlign: "right" }}>
                      {isStarline ? (
                        <Typography
                          variant="body2"
                          sx={{
                            color: "#666",
                            fontSize: isStarline ? "0.9375rem" : { xs: "0.75rem", sm: "0.85rem" },
                            fontWeight: 600,
                          }}
                        >
                          {formatTime(openTimeValue)}
                        </Typography>
                      ) : (
                        <>
                          <Typography variant="body2" sx={{ color: "#666", fontSize: { xs: "0.75rem", sm: "0.85rem" }, lineHeight: 1.4 }}>
                            Open: {formatTime(openTimeValue)}
                          </Typography>
                          <Typography variant="body2" sx={{ color: "#666", fontSize: { xs: "0.75rem", sm: "0.85rem" }, lineHeight: 1.4 }}>
                            Close: {formatTime(closeTimeValue)}
                          </Typography>
                        </>
                      )}
                    </Box>
                    <Tooltip
                      title={isDisabledGame ? GAME_DISABLED_MESSAGE : ""}
                      placement="top"
                    >
                      <span>
                        <Fab
                          size="medium"
                          sx={{
                            bgcolor: isDisabledGame ? "#607d8b" : isOpen ? "#6B2C91" : "#9e9e9e",
                            color: "#fff",
                            width: 44,
                            height: 44,
                            boxShadow:
                              isOpen && !isDisabledGame
                                ? "0 2px 8px rgba(107, 44, 145, 0.3)"
                                : "0 2px 6px rgba(0,0,0,0.2)",
                            "&:hover": {
                              bgcolor: isDisabledGame ? "#607d8b" : isOpen ? "#5a2377" : "#9e9e9e",
                            },
                            "&.Mui-disabled": {
                              bgcolor: isDisabledGame ? "#607d8b" : "#9e9e9e",
                              color: "#fff",
                            },
                          }}
                          onClick={handlePlay}
                          disabled={!isOpen || !marketId || isDisabledGame}
                        >
                          <Icon
                            icon={
                              isDisabledGame
                                ? "mdi:lock-outline"
                                : isOpen
                                  ? "mdi:play"
                                  : "mdi:pause"
                            }
                            width={24}
                            height={24}
                          />
                        </Fab>
                      </span>
                    </Tooltip>
                  </Box>
                </Box>

                {/* Bottom Action Bar - same as app (CHART strip + RUNNING NOW / CLOSED) */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Button
                    variant="contained"
                    startIcon={<Icon icon="mdi:chart-bar" width={18} height={18} />}
                    size="small"
                    onClick={() => handleOpenChartModal(marketId, marketName)}
                    sx={{
                      bgcolor: "#6B2C91",
                      color: "#fff",
                      textTransform: "uppercase",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      py: 0.65,
                      px: 1.5,
                      borderRadius: "0 0 0 12px",
                      minWidth: 140,
                      clipPath: "polygon(0 0, calc(100% - 12px) 0, 100% 100%, 0 100%)",
                      "&:hover": { bgcolor: "#5a2377" },
                    }}
                  >
                    CHART
                  </Button>
                  <Box
                    component="span"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundImage: isDisabledGame
                        ? "linear-gradient(180deg, #78909c 0%, #455a64 100%)"
                        : isOpen
                        ? "linear-gradient(180deg, #1B9D69 0%, #093725 100%)"
                        : "linear-gradient(180deg, #C75210 0%, #A20C0C 100%)",
                      color: "#fff",
                      textTransform: "uppercase",
                      fontSize: "0.7rem",
                      fontWeight: 500,
                      px: 2,
                      py: 0.65,
                      mr: 1.25,
                      mb: 0.25,
                      borderRadius: "20px",
                      flex: 1,
                      minWidth: 120,
                      boxShadow: isDisabledGame
                        ? "0 2px 8px rgba(69, 90, 100, 0.35)"
                        : isOpen
                        ? "0 2px 8px rgba(27, 157, 105, 0.4)"
                        : "0 2px 8px rgba(199, 82, 16, 0.4)",
                      pointerEvents: "none",
                    }}
                  >
                    {isDisabledGame ? "GAME DISABLED" : isOpen ? "RUNNING NOW" : "CLOSED"}
                  </Box>
                </Box>
              </Box>
            </Paper>
          );
        })}

      <Dialog
        open={!!chartModal}
        onClose={() => setChartModal(null)}
        fullWidth
        PaperProps={{ sx: { maxWidth: 320, mx: "auto" } }}
      >
        <DialogTitle sx={{ fontWeight: 700, textAlign: "center" }}>
          Select Chart Type
        </DialogTitle>
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
          }}
        >
          <Button variant="contained" sx={{ fontWeight: 700 }} onClick={handleJodiChart}>
            Jodi Chart
          </Button>
          <Button
            variant="contained"
            sx={{ fontWeight: 700, bgcolor: "#1b3153" }}
            onClick={handlePanaChart}
          >
            Pana Chart
          </Button>
        </DialogContent>
        <DialogActions sx={{ justifyContent: "center", pb: 1.5 }}>
          <Button onClick={() => setChartModal(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
