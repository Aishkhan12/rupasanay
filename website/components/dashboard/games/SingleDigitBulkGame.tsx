"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Button,
  TextField,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import { useAppSelector } from "@/redux/hooks";
import { isTimePassed } from "@/utils/timeUtils";

const PRIMARY = "#5B1A8D";

type GameType = "open" | "close";

export default function SingleDigitBulkPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const { currentMarket } = useAppSelector((state) => state.markets);
  const [gameType, setGameType] = useState<GameType>("open");
  const [points, setPoints] = useState<string>("");
  const [digitBids, setDigitBids] = useState<Record<number, number>>({
    0: 0,
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
  });
  const [balance] = useState(100.0);
  const [timeLeft, setTimeLeft] = useState({
    hours: 10,
    minutes: 28,
    seconds: 5,
  });

  // Check if open time has passed
  const openTime = currentMarket
    ? (currentMarket as any)?.openTime || (currentMarket as any)?.openingTime
    : null;
  const isOpenTimePassed = openTime ? isTimePassed(openTime) : false;

  // Force switch to close if open time has passed and user is on open
  useEffect(() => {
    if (isOpenTimePassed && gameType === "open") {
      setGameType("close");
    }
  }, [isOpenTimePassed, gameType]);

  // Timer countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) {
          seconds = 59;
          minutes--;
          if (minutes < 0) {
            minutes = 59;
            hours--;
            if (hours < 0) {
              hours = 0;
              minutes = 0;
              seconds = 0;
            }
          }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleBack = () => {
    router.back();
  };

  const handleGameTypeChange = (event: SelectChangeEvent) => {
    setGameType(event.target.value as GameType);
  };

  const handlePointsChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  };

  const handleDigitClick = (digit: number) => {
    const pointsValue = Number(points) || 0;
    if (pointsValue > 0) {
      setDigitBids((prev) => ({
        ...prev,
        [digit]: prev[digit] + pointsValue,
      }));
      // Don't clear points input - keep it for next click
    }
  };

  const handleClearData = useCallback(() => {
    setDigitBids({
      0: 0,
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
      6: 0,
      7: 0,
      8: 0,
      9: 0,
    });
    setPoints("");
  }, []);

  const totalPoints = Object.values(digitBids).reduce(
    (sum, points) => sum + points,
    0,
  );
  const totalBid = Object.values(digitBids).filter(
    (points) => points > 0,
  ).length;

  const createPayload = useCallback(() => {
    const bidTable = Object.entries(digitBids)
      .filter(([_, points]) => points > 0)
      .map(([digit, points]) => ({
        digit: String(digit).padStart(1, "0"),
        bid: points,
      }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "",
      type: gameType,
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [digitBids, gameType, totalBid, totalPoints, marketId, gameTypeParam]);

  const handleSubmit = useCallback(
    async (payload: any) => {
      if (totalPoints === 0) {
        return;
      }

      if (totalBid > balance) {
        alert("Insufficient balance!");
        return;
      }

      // Payload is already created and logged in GameBottomBar
      // Here you can make the API call
      try {
        // TODO: Replace with actual API call
        // const response = await fetch('/api/submit-bid', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify(payload),
        // });
        // const result = await response.json();

        // Clear bids after submission
        handleClearData();
      } catch (error) {
        console.error("Error submitting bid:", error);
      }
    },
    [totalPoints, totalBid, balance, handleClearData],
  );

  const payload = useMemo(() => {
    if (totalBid === 0) return null;
    return createPayload();
  }, [totalBid, createPayload]);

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
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
          pt: { xs: 13, sm: 13 }, // Space for fixed AppBar
          pb: { xs: 9, sm: 10 }, // Space for bottom bar
          maxWidth: 425,
          width: "100%",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="Single Digit Bulk"
          onBack={handleBack}
          showDate={true}
          showTimeLeft={true}
          showBalance={true}
          showLogo={true}
          logoText="Rupa999"
          bidType={gameType}
        />

        {/* Main Content Area */}
        <Container
          maxWidth={false}
          sx={{
            mx: "auto",
            px: { xs: 1.5, sm: 2 },
            // py: { xs: 2,  },
          }}
        >
          {/* TITLE */}
          {/* <Typography
            sx={{
              textAlign: "center",
              fontWeight: 700,
              color: PRIMARY,
              mt: { xs: 1, sm: 1.5 },
              mb: { xs: 2, sm: 2.5 },
              fontSize: { xs: "1.2rem", sm: "1.4rem", md: "1.6rem" },
            }}
          >
            Single Digit Bulk
          </Typography> */}

          {/* FORM */}
          <Box px={2}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: { xs: 1.5, sm: 2 },
              }}
            >
              <Typography
                fontSize={{ xs: "0.75rem", sm: "0.8rem" }}
                sx={{ color: PRIMARY, fontWeight: 600 }}
              >
                Select Game Type :
              </Typography>

              {/* Pill-styled real dropdown */}
              <FormControl
                size="small"
                sx={{
                  flex: 1,
                  maxWidth: 200,
                }}
              >
                <Select
                  value={gameType}
                  onChange={handleGameTypeChange}
                  disabled={isOpenTimePassed && gameType === "open"}
                  IconComponent={() => (
                    <Icon
                      icon="mdi:chevron-down"
                      width={24}
                      height={24}
                      style={{ color: "#fff", marginRight: 8 }}
                    />
                  )}
                  sx={{
                    borderRadius: "20px",
                    bgcolor: PRIMARY,
                    color: "#fff",
                    textTransform: "none",
                    height: 30,
                    opacity: isOpenTimePassed && gameType === "open" ? 0.5 : 1,
                    cursor:
                      isOpenTimePassed && gameType === "open"
                        ? "not-allowed"
                        : "pointer",
                    "& .MuiSelect-select": {
                      py: 1,
                      pl: 2,
                      pr: 3,
                      display: "flex",
                      alignItems: "center",
                    },
                    "& .MuiSvgIcon-root": {
                      display: "none",
                      borderRadius: "20px",
                    },
                    "& fieldset": {
                      borderColor: "transparent",
                    },
                    "&:hover fieldset": {
                      borderColor: "transparent",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "transparent",
                    },
                  }}
                >
                  <MenuItem sx={{ height: 30 }} value="open" disabled={isOpenTimePassed}>
                    {isOpenTimePassed ? "Open (Closed)" : "Open"}
                  </MenuItem>
                  <MenuItem sx={{ height: 30 }} value="close">Close</MenuItem>
                </Select>
              </FormControl>
            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: { xs: 2, sm: 2.5 },
              }}
            >
              <Typography
                fontSize={{ xs: "0.75rem", sm: "0.8rem" }}
                sx={{ color: PRIMARY, fontWeight: 600 }}
              >
                Enter Points :
              </Typography>

              <TextField
                fullWidth
                type="number"
                size="small"
                placeholder="Enter Points"
                value={points}
                onChange={(e) => handlePointsChange(e.target.value)}
                sx={{
                  height: 30,
                  width: "55%",
                  fontSize: { xs: "0.75rem"},
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "20px",
                    height: 30,
                    "& fieldset": {
                      borderColor: PRIMARY, 
                    },
                    "&:hover fieldset": {
                      borderColor: PRIMARY,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: PRIMARY,
                    },
                  },
                }}
              />
            </Box>
          </Box>

          {/* NUMBER GRID */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: { xs: 1.5, sm: 2 },
              px: 2,
              mt: 2,
            }}
          >
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
              <DigitCard
                key={num}
                number={num}
                points={digitBids[num]}
                onClick={() => handleDigitClick(num)}
              />
            ))}
          </Box>

          {/* ZERO - Centered in middle column */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: { xs: 1.5, sm: 2 },
              px: 2,
              mt: { xs: 1.5, sm: 2 },
            }}
          >
            <Box /> {/* Empty left column */}
            <DigitCard
              number={0}
              points={digitBids[0]}
              onClick={() => handleDigitClick(0)}
            />{" "}
            {/* Zero in center column */}
            <Box /> {/* Empty right column */}
          </Box>

          {/* CLEAR */}
          <Box textAlign="center" mt={{ xs: 2, sm: 2.5 }}>
            <Button
              onClick={handleClearData}
              sx={{
                bgcolor: "#B00000",
                color: "#fff",
                borderRadius: "8px",
                px: { xs: 3, sm: 4 },
                py: { xs: 0.75, sm: 1 },
                fontSize: { xs: "0.7rem", sm: "0.75rem" },
                fontWeight: 600,
                textTransform: "uppercase",
                "&:hover": { bgcolor: "#900000" },
              }}
            >
              CLEAR DATA
            </Button>
          </Box>
        </Container>

        {/* Bottom Bar */}
        <GameBottomBar
          marketId={marketId}
          gameType={gameTypeParam}
          leftLabel="BID"
          leftValue={totalBid}
          middleLabel="POINTS"
          middleValue={totalPoints}
          rightButtonText="SUBMIT"
          payload={payload}
          onSubmit={handleSubmit}
          rightButtonVariant="contained"
          buttonBackgroundColor="#B00000"
          buttonHoverColor="#900000"
          buttonDisabled={totalBid === 0}
        />
      </Box>
    </Box>
  );
}

/* -------------------------------------------------------------------------- */
/*                                DIGIT CARD                                  */
/* -------------------------------------------------------------------------- */

function DigitCard({
  number,
  points,
  onClick,
}: {
  number: number;
  points: number;
  onClick: () => void;
}) {
  return (
    <Box
      onClick={onClick}
      sx={{
        position: "relative",
        bgcolor: PRIMARY,
        color: "#fff",
        height: { xs: 50 },
        borderRadius: 2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: 700,
        fontSize: { xs: "1.2rem", sm: "1.5rem", md: "1.8rem" },
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        "&:hover": {
          transform: "scale(1.05)",
          boxShadow: "0 4px 12px rgba(91, 26, 141, 0.4)",
        },
        "&:active": {
          transform: "scale(0.98)",
        },
      }}
    >
      {number}

      <Box
        sx={{
          position: "absolute",
          top: 5,
          right: 5,
          width: { xs: 22, sm: 24, md: 26 },
          height: { xs: 22, sm: 24, md: 26 },
          bgcolor: "#fff",
          color: PRIMARY,
          borderRadius: "50%",
          fontSize: { xs: "0.65rem", sm: "0.7rem", md: "0.75rem" },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: 700,
          boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
        }}
      >
        {points > 0 ? points : 0}
      </Box>
    </Box>
  );
}
