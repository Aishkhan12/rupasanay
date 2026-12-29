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
  Checkbox,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

type GameOpenClose = "open" | "close";
type PanaTypeOption = "SP" | "DP" | "TP";
type PanaKind = PanaTypeOption | "--";
type SelectedPanaTypes = Record<PanaTypeOption, boolean>;

const PANA_TYPE_OPTIONS: PanaTypeOption[] = ["SP", "DP", "TP"];

interface PanaEntry {
  id: string;
  pana: string;
  points: number;
  panaType: PanaKind;
  gameType: GameOpenClose;
  digitSequence: "SP" | "DP" | "TP";
  gameTypeMotor: string; // sp_motor, dp_motor, tp_motor
}

const PRIMARY = "#5B1A8D";
const BID_LIST_COLUMNS = [
  { key: "pana", label: "Pana", minWidth: 80 },
  { key: "points", label: "Points", flex: 1, align: "center" as const },
  { key: "gameType", label: "Type", minWidth: 60, align: "center" as const },
  { key: "action", label: "Action", minWidth: 60, align: "right" as const },
];

// SP (Single Pana Bulk) data mapped by digit
const SP_BY_DIGIT: Record<string, number[]> = {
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

// DP (Double Pana) data mapped by digit
const DP_BY_DIGIT: Record<string, number[]> = {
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

// TP (Triple Pana) data mapped by digit
const TP_BY_DIGIT: Record<string, string[]> = {
  "1": ["777"],
  "2": ["444"],
  "3": ["111"],
  "4": ["888"],
  "5": ["555"],
  "6": ["222"],
  "7": ["999"],
  "8": ["666"],
  "9": ["333"],
  "0": ["000"],
};

// Get pana numbers for a digit based on selected options (supports multi-select)
const getPanaForDigit = (
  digit: string,
  selectedOptions: { SP: boolean; DP: boolean; TP: boolean }
): Array<{ pana: string; type: "SP" | "DP" | "TP"; gameType: string }> => {
  const digitStr = String(digit);
  const results: Array<{ pana: string; type: "SP" | "DP" | "TP"; gameType: string }> = [];

  // Collect pana numbers from all selected options
  if (selectedOptions.SP) {
    const spNumbers = (SP_BY_DIGIT[digitStr] || []).map(String);
    results.push(
      ...spNumbers.map((num) => ({
        pana: num,
        type: "SP" as const,
        gameType: "sp_motor",
      }))
    );
  }

  if (selectedOptions.DP) {
    const dpNumbers = (DP_BY_DIGIT[digitStr] || []).map(String);
    results.push(
      ...dpNumbers.map((num) => ({
        pana: num,
        type: "DP" as const,
        gameType: "dp_motor",
      }))
    );
  }

  if (selectedOptions.TP) {
    const tpNumbers = TP_BY_DIGIT[digitStr] || [];
    results.push(
      ...tpNumbers.map((num) => ({
        pana: num,
        type: "TP" as const,
        gameType: "tp_motor",
      }))
    );
  }

  return results;
};

// Validate single digit input (0-9)
const validateSingleDigit = (text: string): string => {
  const numericValue = text.replace(/[^0-9]/g, "");
  if (numericValue.length === 0) return "";
  // Return only the first digit
  return numericValue.slice(0, 1);
};

export default function SPDPTPGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "sp_dp_tp";
  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [selectedPanaTypes, setSelectedPanaTypes] = useState<SelectedPanaTypes>({
    SP: true, // SP selected by default
    DP: false,
    TP: false,
  });
  const [digit, setDigit] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [errors, setErrors] = useState({
    digit: "",
    points: "",
  });
  const [entries, setEntries] = useState<PanaEntry[]>([]);

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback(
    (event: SelectChangeEvent) => {
      setGameType(event.target.value as GameOpenClose);
    },
    []
  );

  const handlePanaTypeChange = useCallback((type: PanaTypeOption) => {
    setSelectedPanaTypes((prev) => {
      const newState = { ...prev };

      // If clicking the same option that's already selected
      if (prev[type]) {
        // Count how many options are currently selected
        const selectedCount = Object.values(prev).filter(Boolean).length;

        // Prevent deselecting if it's the last selected option (must have at least one)
        if (selectedCount > 1) {
          newState[type] = false;
        }
        // If it's the last one, don't allow deselecting
      } else {
        // Select this option (multi-select enabled)
        newState[type] = true;
      }

      return newState;
    });
  }, []);

  const handleDigitChange = useCallback((value: string) => {
    const validatedDigit = validateSingleDigit(value);
    setDigit(validatedDigit);
    if (validatedDigit) {
      setErrors((prev) => ({ ...prev, digit: "" }));
    }
  }, []);

  const handlePointsChange = useCallback((value: string) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    setPoints(numericValue);

    // Clear error when user types valid input
    if (numericValue && parseInt(numericValue) > 0) {
      setErrors((prev) => ({ ...prev, points: "" }));
    }
  }, []);

  const handleGenerate = useCallback(() => {
    if (!digit) return;

    // Get pana numbers for the entered digit based on selected options (supports multi-select)
    const panaData = getPanaForDigit(digit, selectedPanaTypes);

    // Create table rows with pana numbers, points, type, and unique id
    const newRows: PanaEntry[] = panaData.map((item, index) => ({
      id: `${Date.now()}_${index}`, // Unique ID for each row
      pana: item.pana,
      points: parseInt(points) || 0,
      panaType: item.type,
      digitSequence: item.type, // SP, DP, or TP
      gameType: gameType,
      gameTypeMotor: item.gameType, // sp_motor, dp_motor, tp_motor
    }));

    // Append new rows to existing table data instead of replacing
    setEntries((prev) => [...prev, ...newRows]);

    // Clear input fields after generating
    setDigit("");
    setPoints("");
    setErrors({ digit: "", points: "" });
  }, [digit, points, gameType, selectedPanaTypes]);

  const handleRemoveEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const calculateTotalBids = useCallback(() => {
    return entries.length;
  }, [entries]);

  const calculateTotalPoints = useCallback((): number => {
    return entries.reduce((total: number, item: PanaEntry) => total + (item.points || 0), 0);
  }, [entries]);

  const createPayload = useCallback(() => {
    // Aggregate points by digit (pana) - same pana can appear multiple times
    // For SP_DP_TP, we need to preserve gameTypeMotor for each digit
    const digitMap: Record<
      string,
      { bid: number; gameType: string }
    > = {};

    entries.forEach((item) => {
      const digit = String(item.pana).padStart(3, "0"); // Ensure 3-digit format
      if (digitMap[digit]) {
        digitMap[digit].bid += item.points;
      } else {
        digitMap[digit] = {
          bid: item.points,
          gameType: item.gameTypeMotor, // Preserve gameTypeMotor (sp_motor, dp_motor, tp_motor)
        };
      }
    });

    // Create bidTable array - digit should be string as per API
    // For SP_DP_TP, include gameType in each bidTable item
    const bidTable = Object.keys(digitMap)
      .map((digit) => ({
        digit: digit, // Already formatted as 3-digit string
        bid: digitMap[digit].bid,
        gameType: digitMap[digit].gameType, // Required for SP_DP_TP bids
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit)); // Sort by digit

    const payload = {
      marketId: marketId || "", // Provided via query params
      gameType: gameTypeParam || "sp_dp_tp",
      type: gameType,
      bidTable: bidTable,
      totalBid: bidTable.length,
      totalPoints: calculateTotalPoints(),
    };

    return payload;
  }, [entries, gameType, calculateTotalPoints]);

  const handleSubmit = useCallback(async (payload: any) => {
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
      setDigit("");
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

  // Check if Generate button should be enabled
  const isGenerateEnabled = useMemo(() => {
    const hasOptionSelected =
      selectedPanaTypes.SP || selectedPanaTypes.DP || selectedPanaTypes.TP;
    const hasDigit = digit.trim().length > 0;
    const hasPoints = points.trim().length > 0;
    return hasOptionSelected && hasDigit && hasPoints;
  }, [selectedPanaTypes, digit, points]);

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
        title="SP DP TP"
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
          //  py: 2,
        }}
      >

        {/* Checkboxes for Pana Type */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 3,
            mb: 1,
          }}
        >
          {PANA_TYPE_OPTIONS.map((type) => (
            <Box key={type} sx={{ display: "flex", alignItems: "center" }}>
              <Checkbox
                checked={selectedPanaTypes[type]}
                onChange={() => handlePanaTypeChange(type)}
                sx={{
                  color: PRIMARY,
                  "&.Mui-checked": { color: PRIMARY },
                  "& .MuiSvgIcon-root": { fontSize: "1.5rem" },
                }}
              />
              <Typography
                sx={{
                  color: PRIMARY,
                  fontWeight: 700,
                  fontSize: "1rem",
                }}
              >
                {type}
              </Typography>
            </Box>
          ))}
        </Box>
  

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

        {/* Enter Digit */}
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
            Enter Digit :
          </Typography>
          <TextField
            size="small"
            placeholder="Number"
            value={digit}
            onChange={(e) => handleDigitChange(e.target.value)}
            type="text"
            inputProps={{ maxLength: 1 }}
            error={!!errors.digit}
            sx={{
              flex: 1,
              maxWidth: 200,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                height: 40,
                bgcolor: "#fff",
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
            error={!!errors.points}
            sx={{
              flex: 1,
              maxWidth: 200,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                height: 40,
                bgcolor: "#fff",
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

        {/* GENERATE Button - Green, Aligned to Right */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mb: 1,
          }}
        >
          <Button
            onClick={handleGenerate}
            disabled={!isGenerateEnabled}
            variant="contained"
            sx={{
              bgcolor: isGenerateEnabled ? "#4caf50" : "#cccccc",
              color: "#fff",
              borderRadius: 2,
              px: 6,
              // py: 1,
              fontSize: "0.9rem",
              fontWeight: 700,
              textTransform: "uppercase",
              opacity: isGenerateEnabled ? 1 : 0.6,
              "&:hover": {
                bgcolor: isGenerateEnabled ? "#45a049" : "#cccccc",
              },
              "&:disabled": {
                bgcolor: "#cccccc",
                color: "#666666",
              },
            }}
          >
            GENERATE
          </Button>
        </Box>

        {/* Bid List Table */}
        <BidListTable
          columns={BID_LIST_COLUMNS}
          entries={entries.map((entry) => ({
            id: entry.id,
            pana: `${entry.pana.padStart(3, "0")} (${entry.digitSequence})`,
            points: entry.points,
            gameType: entry.gameType === "open" ? "OPEN" : "CLOSE",
          }))}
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
  );
}
