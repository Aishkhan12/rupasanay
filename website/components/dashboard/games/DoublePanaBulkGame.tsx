"use client";

import React, { useState, useMemo, useCallback } from "react";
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
import BidListTable from "@/components/dashboard/custom/BidListTable";

type GameOpenClose = "open" | "close";

interface PanaEntry {
  id: string;
  digit: string; // pana number (3-digit)
  points: number;
  gameMode: GameOpenClose;
}

const PRIMARY = "#5B1A8D";
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0] as const;

// Double Pana Bulk Data - Mapped by digit as per React Native code
const DOUBLE_PANA_BY_DIGIT: Record<string, number[]> = {
  "1": [100, 119, 115, 227, 335, 344, 399, 588, 669],
  "2": [110, 200, 228, 255, 336, 499, 660, 688, 778],
  "3": [166, 229, 300, 337, 355, 445, 599, 779, 788],
  "4": [112, 220, 266, 338, 400, 446, 455, 699, 770],
  "5": [113, 122, 177, 339, 366, 447, 500, 799, 889],
  "6": [114, 277, 330, 448, 466, 445, 600, 880, 899],
  "7": [115, 133, 188, 223, 377, 449, 557, 566, 700],
  "8": [116, 224, 233, 288, 440, 477, 558, 800, 900],
  "9": [117, 144, 199, 225, 388, 559, 577, 667, 900],
  "0": [118, 226, 244, 299, 334, 488, 550, 668, 677],
};

// Get all pana numbers for a digit
const getAllPanaForDigit = (digit: string | number): number[] => {
  return DOUBLE_PANA_BY_DIGIT[String(digit)] || [];
};

const BID_LIST_COLUMNS = [
  { key: "digit", label: "Pana", minWidth: 80 },
  { key: "points", label: "Points", flex: 1, align: "center" as const },
  { key: "gameMode", label: "Type", minWidth: 60, align: "center" as const },
  { key: "action", label: "Action", minWidth: 60, align: "right" as const },
];

export default function DoublePanaBulkGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [points, setPoints] = useState<string>("");
  const [selectedDigits, setSelectedDigits] = useState<number[]>([]);
  const [tableData, setTableData] = useState<PanaEntry[]>([]);

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback(
    (event: SelectChangeEvent) => {
      setGameType(event.target.value as GameOpenClose);
    },
    []
  );

  const handlePointsChange = useCallback((value: string) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    setPoints(numericValue);
  }, []);

  const handleDigitPress = useCallback(
    (digit: number) => {
      if (gameType && points) {
        const enteredPoints = parseInt(points) || 0;
        if (enteredPoints === 0) return;

        // Get ALL pana numbers for this digit
        const allPana = getAllPanaForDigit(digit);

        // Create new entries for all pana numbers
        const newEntries: PanaEntry[] = allPana.map((pana) => ({
          id: `entry_${Date.now()}_${Math.random()}_${digit}_${pana}`,
          digit: String(pana).padStart(3, "0"),
          points: enteredPoints,
          gameMode: gameType,
        }));

        if (newEntries.length > 0) {
          setTableData((prev) => [...prev, ...newEntries]);
        }
      } else {
        // Toggle selection if game type or points not set
        setSelectedDigits((prev) =>
          prev.includes(digit)
            ? prev.filter((d) => d !== digit)
            : [...prev, digit]
        );
      }
    },
    [points, gameType]
  );

  const handleAdd = useCallback(() => {
    if (gameType && selectedDigits.length > 0 && points) {
      const enteredPoints = parseInt(points) || 0;
      if (enteredPoints === 0) return;

      const newEntries: PanaEntry[] = [];
      selectedDigits.forEach((digit) => {
        // Get ALL pana numbers for this digit
        const allPana = getAllPanaForDigit(digit);
        allPana.forEach((pana) => {
          newEntries.push({
            id: `entry_${Date.now()}_${Math.random()}_${digit}_${pana}`,
            digit: String(pana).padStart(3, "0"),
            points: enteredPoints,
            gameMode: gameType,
          });
        });
      });

      if (newEntries.length > 0) {
        setTableData((prev) => [...prev, ...newEntries]);
        // Clear selections
        setSelectedDigits([]);
        setPoints("");
      }
    }
  }, [selectedDigits, points, gameType]);

  const handleRemoveEntry = useCallback((id: string) => {
    setTableData((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const calculateTotalBids = useCallback(() => {
    return tableData.length;
  }, [tableData]);

  const calculateTotalPoints = useCallback(() => {
    return tableData.reduce((total, item) => total + (item.points || 0), 0);
  }, [tableData]);

  const createPayload = useCallback(() => {
    // Aggregate points by digit (pana) - same pana can appear multiple times
    const digitMap: Record<string, number> = {};
    tableData.forEach((item) => {
      const digit = String(item.digit).padStart(3, "0"); // Ensure 3-digit format
      if (digitMap[digit]) {
        digitMap[digit] += item.points;
      } else {
        digitMap[digit] = item.points;
      }
    });

    // Create bidTable array - digit should be string as per API
    const bidTable = Object.keys(digitMap)
      .map((digit) => ({
        digit: digit, // Already formatted as 3-digit string
        bid: digitMap[digit],
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit)); // Sort by digit

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "",
      type: gameType,
      bidTable: bidTable,
      totalBid: bidTable.length,
      totalPoints: calculateTotalPoints(),
    };

    return payload;
  }, [tableData, gameType, calculateTotalPoints, marketId, gameTypeParam]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (tableData.length === 0) {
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

      // Clear data after submission
      setTableData([]);
      setSelectedDigits([]);
      setPoints("");
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [tableData]);

  const totalBid = useMemo(() => calculateTotalBids(), [calculateTotalBids]);
  const totalPoints = useMemo(
    () => calculateTotalPoints(),
    [calculateTotalPoints]
  );

  // Memoize payload to avoid recreating on every render
  const payload = useMemo(() => {
    if (tableData.length === 0) return null;
    return createPayload();
  }, [tableData, createPayload]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#fff",
        pt: { xs: 13, sm: 13 },
        pb: { xs: 9, sm: 10 },
        maxWidth: 425,
        width: "100%",
        mx: "auto",
      }}
    >
      {/* Top Header Bar */}
      <GameAppBar
      title="Double Pana Bulk"
        onBack={handleBack}
        showDate={true}
        showTimeLeft={true}
        showBalance={true}
        bidType={gameType}
        backgroundColor={PRIMARY}
      />

      {/* Main Content Area */}
      <Container
        maxWidth={false}
        sx={{
          px: 2,
          // py: 2,
        }}
      >
        {/* Title */}
        {/* <Typography
          sx={{
            textAlign: "center",
            fontWeight: 700,
            color: PRIMARY,
            mb: 3,
            fontSize: "1.2rem",
          }}
        >
          Double Panna Bulk
        </Typography> */}

        {/* Select Game Type */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography
            sx={{
              color: PRIMARY,
              fontWeight: 600,
              fontSize: "0.85rem",
              minWidth: 120,
            }}
          >
            Select Game Type :
          </Typography>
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
              IconComponent={() => (
                <Icon
                  icon="mdi:chevron-down"
                  width={24}
                  height={24}
                  style={{ color: "#fff", marginRight: 8 }}
                />
              )}
              sx={{
                borderRadius: 2,
                bgcolor: PRIMARY,
                color: "#fff",
                textTransform: "none",
                height: 40,
                "& .MuiSelect-select": {
                  py: 1,
                  pl: 2,
                  pr: 3,
                  display: "flex",
                  alignItems: "center",
                },
                "& .MuiSvgIcon-root": {
                  display: "none",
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
              <MenuItem value="open">Open</MenuItem>
              <MenuItem value="close">Close</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Enter Points */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Typography
            sx={{
              color: PRIMARY,
              fontWeight: 600,
              fontSize: "0.85rem",
              minWidth: 120,
            }}
          >
            Enter Points :
          </Typography>
          <TextField
            size="small"
            placeholder="Points"
            value={points}
            onChange={(e) => handlePointsChange(e.target.value)}
            type="text"
            sx={{
              flex: 1,
              maxWidth: 200,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                height: 40,
                "& fieldset": {
                  borderColor: PRIMARY,
                  borderWidth: 1.2,
                },
                "&:hover fieldset": {
                  borderColor: PRIMARY,
                },
                "&.Mui-focused fieldset": {
                  borderColor: PRIMARY,
                },
              },
              "& .MuiInputBase-input": {
                fontSize: "0.85rem",
              },
            }}
          />
        </Box>

        {/* Number Pad Grid - 2 rows of 5 buttons */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 1,
            mb: 2,
          }}
        >
          {DIGITS.map((digit) => {
            const selected = selectedDigits.includes(digit);
            return (
              <Button
                key={digit}
                onClick={() => handleDigitPress(digit)}
                sx={{
                  bgcolor: selected ? "#4caf50" : PRIMARY,
                  color: "#fff",
                  borderRadius: 2,
                  height: 40,
                  fontSize: "1.2rem",
                  fontWeight: 700,
                  minWidth: 0,
                  "&:hover": {
                    bgcolor: selected ? "#4caf50" : PRIMARY,
                    opacity: 0.9,
                  },
                  "&:active": {
                    transform: "scale(0.95)",
                  },
                }}
              >
                {digit}
              </Button>
            );
          })}
        </Box>

        {/* ADD Button - Green, Centered */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            mb: 2,
          }}
        >
          <Button
            onClick={handleAdd}
            variant="contained"
            sx={{
              bgcolor: "#4caf50",
              color: "#fff",
              borderRadius: 2,
              px: 6,
              // py: 1.5,
              fontSize: "1rem",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": {
                bgcolor: "#45a049",
              },
            }}
          >
            ADD
          </Button>
        </Box>

        {/* Bid List Table */}
        <BidListTable
          columns={BID_LIST_COLUMNS}
          entries={tableData.map((entry) => ({
            id: entry.id,
            digit: entry.digit,
            points: entry.points,
            gameMode: entry.gameMode === "open" ? "OPEN" : "CLOSE",
          }))}
          onDelete={handleRemoveEntry}
          primaryColor={PRIMARY}
          emptyMessage="No data found"
        />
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
        buttonBackgroundColor="#c62828"
        buttonHoverColor="#b71c1c"
        buttonDisabled={totalBid === 0}
      />
    </Box>
  );
}
