"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  MenuItem,
  Select,
  FormControl,
  SelectChangeEvent,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface DpMotorEntry {
  id: string;
  digit: string;
  points: number;
  type: string;
}

const PRIMARY = "#5B1A8D";

// Generate all 3-digit Double Pana combinations from input digits
// This matches the React Native generate3DigitDPCombinations logic exactly
// For "1234", generates 16 combinations:
// - For each digit X: generate X00 and XXY (where Y is each other digit)
// Example: For input "1234"
// - Digit 1: 100, 112, 113, 114
// - Digit 2: 200, 221, 223, 224
// - Digit 3: 300, 331, 332, 334
// - Digit 4: 400, 441, 442, 443
const generate3DigitDPCombinations = (digits: string): string[] => {
  if (digits.length < 4) return [];

  // Convert to numbers (don't sort, use in input order)
  const digitArray = digits.split("").map(Number);

  const combinations = new Set<string>();

  // For each digit X in the input
  for (let i = 0; i < digitArray.length; i++) {
    const digit = digitArray[i];

    // Pattern 1: X00 (digit, 0, 0) - always include 0
    const combo1 = `${digit}00`;
    if (parseInt(combo1) >= 100 && parseInt(combo1) <= 999) {
      combinations.add(combo1);
    }

    // Pattern 2: XXY where Y is each other digit (excluding current digit)
    for (let j = 0; j < digitArray.length; j++) {
      if (i !== j) {
        const otherDigit = digitArray[j];
        const combo2 = `${digit}${digit}${otherDigit}`;
        if (parseInt(combo2) >= 100 && parseInt(combo2) <= 999) {
          combinations.add(combo2);
        }
      }
    }
  }

  // Convert to numbers, filter valid range, sort, and convert back to strings
  const sortedCombinations = Array.from(combinations)
    .map((str) => parseInt(str, 10))
    .filter((num) => !isNaN(num) && num >= 100 && num <= 999)
    .sort((a, b) => a - b)
    .map((num) => String(num).padStart(3, "0"));

  return sortedCombinations;
};

export default function DpMotorGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "dp_motor";

  const [gameType, setGameType] = useState<"open" | "close">("open");
  const [digits, setDigits] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<DpMotorEntry[]>([]);
  const [errors, setErrors] = useState({
    digit: "",
    points: "",
  });

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback(
    (event: SelectChangeEvent) => {
      setGameType(event.target.value as "open" | "close");
    },
    []
  );

  // Validate digit input - minimum 4 digits
  const handleDigitsChange = useCallback((value: string) => {
    // Remove any non-numeric characters
    const numericText = value.replace(/[^0-9]/g, "");
    setDigits(numericText);
    // Clear error when user types
    if (numericText.length >= 4) {
      setErrors((prev) => ({ ...prev, digit: "" }));
    }
  }, []);

  const handlePointsChange = useCallback((value: string) => {
    const numericText = value.replace(/[^0-9]/g, "");
    setPoints(numericText);
    // Clear error when user types
    if (numericText.length > 0 && parseInt(numericText) > 0) {
      setErrors((prev) => ({ ...prev, points: "" }));
    }
  }, []);

  const handleAdd = useCallback(() => {
    // Reset errors
    const newErrors = { digit: "", points: "" };
    let hasError = false;

    if (!gameType) {
      return;
    }

    if (!digits || digits.length < 4) {
      newErrors.digit = "Please enter at least 4 digits";
      hasError = true;
    }

    if (!points || parseInt(points) <= 0) {
      newErrors.points = "Please enter valid points (greater than 0)";
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    // Generate all 3-digit DP combinations from entered digits
    const sequences = generate3DigitDPCombinations(digits);

    if (sequences.length === 0) {
      setErrors((prev) => ({
        ...prev,
        digit: "Could not generate DP combinations. Please check your input.",
      }));
      return;
    }

    // Clear errors if validation passes
    setErrors({ digit: "", points: "" });

    // Create table rows with digit, points, and unique id
    // Sequences are already sorted in ascending order
    const newRows: DpMotorEntry[] = sequences.map((sequence, index) => ({
      id: `${Date.now()}_${index}`, // Unique ID for each row
      digit: sequence,
      points: parseInt(points) || 0,
      type: gameType === "open" ? "OPEN" : "CLOSE",
    }));

    // Ensure data is set in ascending order (already sorted, but verify)
    // Sort by numeric value to ensure ascending order
    const sortedRows = newRows.sort((a, b) => {
      const numA = parseInt(a.digit, 10);
      const numB = parseInt(b.digit, 10);
      return numA - numB;
    });

    // Set the new data (replaces existing data)
    setEntries(sortedRows);
    // Clear input fields after generating
    setDigits("");
    setPoints("");
  }, [digits, points, gameType]);

  const handleRemoveEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const calculateTotalBids = useCallback(() => {
    return entries.length;
  }, [entries]);

  const calculateTotalPoints = useCallback(() => {
    return entries.reduce((total, item) => total + (item.points || 0), 0);
  }, [entries]);

  const createPayload = useCallback(() => {
    // Create bidTable array from table data
    const bidTable = entries.map((item) => ({
      digit: item.digit,
      bid: item.points,
    }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "dp_motor",
      type: gameType,
      bidTable: bidTable,
      totalBid: entries.length,
      totalPoints: calculateTotalPoints(),
    };

    return payload;
  }, [entries, gameType, calculateTotalPoints]);

  const handleSubmit = useCallback(async (payload: any): Promise<void> => {
    if (entries.length === 0) {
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
      setEntries([]);
      setDigits("");
      setPoints("");
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [entries]);

  const totalBid = useMemo(() => calculateTotalBids(), [calculateTotalBids]);
  const totalPoints = useMemo(
    () => calculateTotalPoints(),
    [calculateTotalPoints]
  );

  // Memoize payload to avoid recreating on every render
  const payload = useMemo(() => {
    if (entries.length === 0) return null;
    return createPayload();
  }, [entries, createPayload]);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#fff",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#fff",
          pt: { xs: 13, sm: 13 }, // Space for fixed AppBar
          pb: { xs: 9, sm: 10 }, // Space for bottom bar
          maxWidth: 425,
          width: "100%",
          mx: "auto",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="DP MOTOR"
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
            DP MOTOR
          </Typography> */}

          {/* Input Fields */}
          <Box >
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
                      fontSize: "0.85rem",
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

            {/* Enter Digits */}
            <Box >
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
                  Enter Digits :
                </Typography>
                <TextField
                  size="small"
                  placeholder="Enter minimum 4 digits"
                  value={digits}
                  onChange={(e) => handleDigitsChange(e.target.value)}
                  type="text"
                  error={!!errors.digit}
                  sx={{
                    flex: 1,
                    maxWidth: 200,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      height: 40,
                      "& fieldset": {
                        borderColor: errors.digit ? "#FF0000" : PRIMARY,
                        borderWidth: errors.digit ? 2 : 1.2,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.digit ? "#FF0000" : PRIMARY,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: errors.digit ? "#FF0000" : PRIMARY,
                      },
                    },
                    "& .MuiInputBase-input": {
                      fontSize: "0.85rem",
                    },
                  }}
                />
              </Box>
              {errors.digit && (
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                    mb: 1,
                  }}
                >
                  <Typography
                    sx={{
                      color: "#FF0000",
                      fontSize: "0.7rem",
                      pr: 1,
                    }}
                  >
                    {errors.digit}
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Enter Points */}
            <Box >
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
                  placeholder="Enter Points"
                  value={points}
                  onChange={(e) => handlePointsChange(e.target.value)}
                  type="text"
                  error={!!errors.points}
                  sx={{
                    flex: 1,
                    maxWidth: 200,
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      height: 40,
                      "& fieldset": {
                        borderColor: errors.points ? "#FF0000" : PRIMARY,
                        borderWidth: errors.points ? 2 : 1.2,
                      },
                      "&:hover fieldset": {
                        borderColor: errors.points ? "#FF0000" : PRIMARY,
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: errors.points ? "#FF0000" : PRIMARY,
                      },
                    },
                    "& .MuiInputBase-input": {
                      fontSize: "0.85rem",
                    },
                  }}
                />
              </Box>
              {errors.points && (
                <Box
                  sx={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "flex-end",
                    mb: 1,
                  }}
                >
                  <Typography
                    sx={{
                      color: "#FF0000",
                      fontSize: "0.7rem",
                      pr: 1,
                    }}
                  >
                    {errors.points}
                  </Typography>
                </Box>
              )}
            </Box>
          </Box>

          {/* ADD Button */}
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{
                bgcolor: "#4caf50",
                color: "#fff",
                borderRadius: 2,
                px: 6,
                // py: 1,
                fontWeight: 700,
                fontSize: "0.9rem",
                textTransform: "uppercase",
                "&:hover": { bgcolor: "#45a049" },
              }}
            >
              ADD
            </Button>
          </Box>

          {/* Bid List Table */}
          <BidListTable
            columns={[
              { key: "digit", label: "Digit", minWidth: 60 },
              { key: "points", label: "Points", flex: 1, align: "center" },
              { key: "type", label: "Type", minWidth: 60, align: "center" },
              { key: "action", label: "Action", minWidth: 60, align: "right" },
            ]}
            entries={entries}
            onDelete={handleRemoveEntry}
            primaryColor={PRIMARY}
            emptyMessage="No data found"
          />
        </Container>

        {/* Bottom Bar */}
        <GameBottomBar
          leftLabel="BID"
          leftValue={totalBid}
          middleLabel="POINTS"
          middleValue={totalPoints}
        marketId={marketId}
        gameType={gameTypeParam}
          rightButtonText="SUBMIT"
          payload={payload}
          onSubmit={handleSubmit}
          rightButtonVariant="contained"
          buttonBackgroundColor="#c62828"
          buttonHoverColor="#b71c1c"
          buttonDisabled={totalBid === 0}
        />
      </Box>
    </Box>
  );
}
