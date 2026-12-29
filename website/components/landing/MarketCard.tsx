"use client";

import { forwardRef, memo } from "react";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import type { Market } from "@/redux/services/marketsService";
import { formatTime } from "@/utils/timeUtils";
import { GAME_DISABLED_MESSAGE, isMarketDisabled } from "@/utils/marketAccess";
import { toastWarn } from "@/utils/toast";
import GameDisabledBadge from "@/components/common/GameDisabledBadge";
import { LANDING_NAVY, LANDING_PURPLE } from "./constants";
import { getMarketId, getMarketNumbers } from "./utils";

type MarketCardProps = {
  market: Market;
};

const chartButtonSx = {
  flex: 1,
  bgcolor: "#fff",
  color: LANDING_NAVY,
  border: `1px solid ${LANDING_PURPLE}`,
  textTransform: "none",
  fontSize: { xs: "0.7rem", sm: "0.75rem" },
  fontWeight: 600,
  borderRadius: 2,
  py: { xs: 0.75, sm: 1 },
  boxShadow: "0 2px 8px rgba(227, 242, 253, 0.4)",
  "&:hover": {
    bgcolor: "#bbdefb",
    boxShadow: "0 4px 12px rgba(227, 242, 253, 0.5)",
  },
} as const;

const MarketCard = forwardRef<HTMLDivElement, MarketCardProps>(
  function MarketCard({ market }, ref) {
    const router = useRouter();
    const gameDisabled = isMarketDisabled(market);
    const marketId = getMarketId(market);
    const marketName = encodeURIComponent(market.name || "market");

    const openChart = (chartType: "pana-chart" | "jodi-chart") => {
      if (!marketId) return;
      router.push(`/chart/${marketName}/${chartType}?marketId=${marketId}`);
    };

    const handlePlay = () => {
      if (gameDisabled) {
        toastWarn(GAME_DISABLED_MESSAGE);
        return;
      }
      router.push("/game-dashboard");
    };

    return (
      <Card
        ref={ref}
        sx={{
          position: "relative",
          borderRadius: { xs: 2, md: 3 },
          color: gameDisabled ? "#eceff1" : "#fff",
          backgroundColor: gameDisabled ? "#9e9e9e" : LANDING_PURPLE,
          opacity: 1,
          transition:
            "transform 0.28s ease, box-shadow 0.35s ease, background-color 0.35s ease, color 0.25s ease",
          boxShadow: gameDisabled
            ? "0 2px 12px rgba(0, 0, 0, 0.16)"
            : "0 4px 20px rgba(26, 35, 126, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)",
          border: gameDisabled
            ? "1px solid #bdbdbd"
            : "1px solid rgba(255, 255, 255, 0.1)",
          "&:hover": gameDisabled
            ? {
                transform: "none",
                backgroundColor: "#9e9e9e",
                color: "#eceff1",
              }
            : {
                transform: "translateY(-4px)",
                boxShadow:
                  "0 8px 30px rgba(75, 0, 130, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.2)",
                backgroundColor: "#E8D5F5",
                color: LANDING_PURPLE,
              },
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 2.5, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-start",
              mb: { xs: 1.5, md: 2 },
              gap: { xs: 1, md: 2 },
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "1rem", sm: "1.1rem", md: "1.25rem" },
                    wordBreak: "break-word",
                  }}
                >
                  {market.name || "N/A"}
                </Typography>
                {gameDisabled && <GameDisabledBadge compact />}
              </Box>
              <Typography
                sx={{
                  fontWeight: 500,
                  fontSize: { xs: "0.85rem", md: "0.95rem" },
                }}
              >
                {getMarketNumbers(market)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-end",
                flexShrink: 0,
              }}
            >
              <Typography
                sx={{
                  fontSize: { xs: "0.75rem", sm: "0.8rem", md: "0.875rem" },
                  mb: 0.5,
                  fontWeight: 500,
                  textShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
                  whiteSpace: "nowrap",
                }}
              >
                Open: {formatTime(market.openTime)}
              </Typography>
              <Typography
                sx={{
                  fontSize: { xs: "0.75rem", sm: "0.8rem", md: "0.875rem" },
                  fontWeight: 500,
                  textShadow: "0 1px 2px rgba(0, 0, 0, 0.2)",
                  whiteSpace: "nowrap",
                }}
              >
                Close: {formatTime(market.closeTime)}
              </Typography>
            </Box>
          </Box>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              gap: { xs: 1, sm: 1 },
            }}
          >
            <Button
              size="small"
              variant="contained"
              onClick={() => openChart("pana-chart")}
              sx={chartButtonSx}
            >
              Pana Chart
            </Button>
            <Button
              size="small"
              variant="contained"
              onClick={() => openChart("jodi-chart")}
              sx={chartButtonSx}
            >
              Jodi Chart
            </Button>
            <Button
              size="small"
              variant="contained"
              className={gameDisabled ? undefined : "play-game-glow"}
              disabled={gameDisabled}
              startIcon={
                gameDisabled ? (
                  <Icon icon="mdi:lock-outline" width={16} height={16} />
                ) : undefined
              }
              onClick={handlePlay}
              sx={{
                flex: 1,
                background: "linear-gradient(135deg, #fff 0%, #e3f2fd 100%)",
                color: LANDING_NAVY,
                textTransform: "none",
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
                fontWeight: 700,
                border: `1px solid ${LANDING_PURPLE}`,
                borderRadius: 2,
                py: { xs: 0.75, sm: 1 },
                position: "relative",
                "&:hover": {
                  transform: gameDisabled ? "none" : "translateY(-1px)",
                  background: "linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)",
                },
                "&.Mui-disabled": {
                  opacity: 1,
                  animation: "none",
                  background: "#546e7a",
                  backgroundColor: "#546e7a",
                  color: "#fff",
                  WebkitTextFillColor: "#fff",
                  border: "1px solid #37474f",
                  boxShadow: "none",
                  cursor: "not-allowed",
                  "&:hover": {
                    background: "#546e7a",
                    transform: "none",
                  },
                },
              }}
            >
              {gameDisabled ? "DISABLED" : "PLAY GAME"}
            </Button>
          </Box>
        </CardContent>
      </Card>
    );
  }
);

export default memo(MarketCard);
