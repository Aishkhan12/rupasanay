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
  Modal,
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

// Single Pana Bulk Data - Mapped by digit as per React Native code
const SINGLE_PANA_BY_DIGIT: Record<string, number[]> = {
  "1": [128, 137, 146, 236, 245, 290, 380, 470, 489, 560, 579, 678],
  "2": [129, 138, 147, 156, 237, 246, 345, 390, 480, 570, 589, 679],
  "3": [120, 139, 148, 157, 238, 247, 256, 346, 490, 580, 670, 679],
  "4": [130, 149, 158, 167, 239, 248, 257, 347, 356, 590, 680, 789],
  "5": [140, 159, 168, 230, 249, 258, 267, 348, 357, 456, 690, 780],
  "6": [123, 150, 169, 178, 240, 259, 268, 349, 358, 367, 457, 790],
  "7": [124, 160, 179, 250, 269, 278, 340, 359, 368, 458, 467, 890],
  "8": [125, 134, 170, 189, 260, 279, 350, 369, 378, 459, 468, 567],
  "9": [126, 135, 180, 234, 270, 289, 360, 379, 450, 469, 478, 568],
  "0": [127, 136, 145, 190, 235, 280, 370, 389, 460, 479, 459, 578],
};

// Get all pana numbers for a digit
const getAllPanaForDigit = (digit: string | number): number[] => {
  return SINGLE_PANA_BY_DIGIT[String(digit)] || [];
};

const BID_LIST_COLUMNS = [
  { key: "digit", label: "Pana", minWidth: 80 },
  { key: "points", label: "Points", flex: 1, align: "center" as const },
  { key: "gameMode", label: "Type", minWidth: 60, align: "center" as const },
  { key: "action", label: "Action", minWidth: 60, align: "right" as const },
];

export default function SinglePanaBulkGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [points, setPoints] = useState<string>("");
  const [pointsError, setPointsError] = useState<string>("");
  const [selectedDigits, setSelectedDigits] = useState<number[]>([]);
  const [tableData, setTableData] = useState<PanaEntry[]>([]);
  const [dropdownVisible, setDropdownVisible] = useState(false);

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
    // Clear error when user types valid input
    if (numericValue && parseInt(numericValue) > 0) {
      setPointsError("");
    }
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
    // Validate game type
    if (!gameType) {
      return;
    }

    // Validate points
    if (!points || points.trim() === "") {
      setPointsError("Please enter points");
      return;
    }

    const enteredPoints = parseInt(points) || 0;
    if (enteredPoints <= 0) {
      setPointsError("Please enter valid points (greater than 0)");
      return;
    }

    // Validate selected digits
    if (selectedDigits.length === 0) {
      return;
    }

    // Clear errors
    setPointsError("");

    // Add pana numbers to table for selected digits
    const newEntries: PanaEntry[] = [];
    selectedDigits.forEach((digit) => {
      const panaList = getAllPanaForDigit(digit);
      panaList.forEach((pana) => {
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
    }

    // Clear selections and points
    setSelectedDigits([]);
    setPoints("");
  }, [selectedDigits, points, gameType]);

  const handleRemoveEntry = useCallback((id: string) => {
    setTableData((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const calculateTotalBids = useCallback(() => {
    return tableData.filter((item) => item.points > 0).length;
  }, [tableData]);

  const calculateTotalPoints = useCallback(() => {
    return tableData.reduce((sum, item) => sum + (item.points || 0), 0);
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

    console.log("Payload:", JSON.stringify(payload, null, 2));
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
      title="Single Pana Bulk"
        onBack={handleBack}
        showDate={true}
        showTimeLeft={true}
        showBalance={true}
        bidType={gameType}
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
          Single Panna Bulk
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
            error={!!pointsError}
            helperText={pointsError}
            sx={{
              flex: 1,
              maxWidth: 200,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                height: 40,
                "& fieldset": {
                  borderColor: pointsError ? "#FF0000" : PRIMARY,
                  borderWidth: pointsError ? 2 : 1.2,
                },
                "&:hover fieldset": {
                  borderColor: pointsError ? "#FF0000" : PRIMARY,
                },
                "&.Mui-focused fieldset": {
                  borderColor: pointsError ? "#FF0000" : PRIMARY,
                },
              },
              "& .MuiInputBase-input": {
                fontSize: "0.85rem",
              },
              "& .MuiFormHelperText-root": {
                margin: 0,
                textAlign: "right",
                fontSize: "0.7rem",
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
