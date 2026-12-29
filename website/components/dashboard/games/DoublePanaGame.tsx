"use client";

import React, { useState, useMemo, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  TextField,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";
import { useAppDispatch } from "@/redux/hooks";
import { createBidAsync, createStarlineBidAsync } from "@/redux/services/bidsService";
import { toastError, toastSuccess } from "@/utils/toast";

type GameOpenClose = "open" | "close";

interface PanaEntry {
  id: string;
  digit: string; // pana number (3-digit)
  points: number;
  gameType: GameOpenClose;
}

const PRIMARY = "#5B1A8D";

// Valid double pana numbers from the React Native code
const VALID_DOUBLE_PANA = [
  // Column 1
  100, 119, 115, 227, 335, 344, 399, 588, 669,
  // Column 2
  110, 200, 228, 255, 336, 499, 660, 688, 778,
  // Column 3
  166, 229, 300, 337, 355, 445, 599, 779, 788,
  // Column 4
  112, 220, 266, 338, 400, 446, 455, 699, 770,
  // Column 5
  113, 122, 177, 339, 366, 447, 500, 799, 889,
  // Column 6
  114, 277, 330, 448, 466, 445, 600, 880, 899,
  // Column 7
  115, 133, 188, 223, 377, 449, 557, 566, 700,
  // Column 8
  116, 224, 233, 288, 440, 477, 558, 800, 900,
  // Column 9
  117, 144, 199, 225, 388, 559, 577, 667, 900,
  // Column 0
  118, 226, 244, 299, 334, 488, 550, 668, 677,
];

// Check if a pana number is in the valid list
const isValidDoublePana = (value: string): boolean => {
  if (value.length !== 3) return false;
  const num = parseInt(value);
  return VALID_DOUBLE_PANA.includes(num);
};

const BID_LIST_COLUMNS = [
  { key: "digit", label: "Pana", minWidth: 80 },
  { key: "points", label: "Points", flex: 1, align: "center" as const },
  { key: "gameType", label: "Type", minWidth: 60, align: "center" as const },
  { key: "action", label: "Action", minWidth: 60, align: "right" as const },
];

export default function DoublePanaGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const isStarline = searchParams.get("isStarline") === "1";
  const dispatch = useAppDispatch();

  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [digit, setDigit] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<PanaEntry[]>([]);
  const [errors, setErrors] = useState({
    digit: "",
    points: "",
  });

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback((event: SelectChangeEvent) => {
    setGameType(event.target.value as GameOpenClose);
  }, []);

  const handleDigitChange = useCallback((value: string) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    if (numericValue.length <= 3) {
      setDigit(numericValue);

      // Clear error when user types
      if (numericValue.length > 0) {
        setErrors((prev) => ({ ...prev, digit: "" }));
      }

      // Validate when 3 digits are entered
      if (numericValue.length === 3) {
        if (!isValidDoublePana(numericValue)) {
          setErrors((prev) => ({ ...prev, digit: "Please enter a valid double pana" }));
        } else {
          setErrors((prev) => ({ ...prev, digit: "" }));
        }
      }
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

  const handleAdd = useCallback(() => {
    // Reset errors
    const newErrors = { digit: "", points: "" };
    let hasError = false;

    // Validate game type
    if (!gameType) {
      return;
    }

    // Validate digit
    if (!digit || digit.length !== 3) {
      newErrors.digit = "Please enter exactly 3 digits";
      hasError = true;
    } else if (!isValidDoublePana(digit)) {
      newErrors.digit = "Please enter a valid double pana";
      hasError = true;
    }

    // Validate points
    if (!points || points.trim() === "") {
      newErrors.points = "Please enter points";
      hasError = true;
    } else {
      const pointsNum = parseInt(points);
      if (isNaN(pointsNum) || pointsNum <= 0) {
        newErrors.points = "Please enter valid points (greater than 0)";
        hasError = true;
      }
    }

    if (hasError) {
      setErrors(newErrors);
      return;
    }

    // Always create a new entry (don't merge points)
    setEntries([
      ...entries,
      {
        id: `${digit}-${gameType}-${Date.now()}-${Math.random()}`,
        digit: digit.padStart(3, "0"),
        points: parseInt(points),
        gameType,
      },
    ]);

    // Clear input fields and errors
    setDigit("");
    setPoints("");
    setErrors({ digit: "", points: "" });
  }, [digit, points, entries, gameType]);

  const handleRemoveEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const calculateTotalBids = useCallback(() => {
    return entries.length;
  }, [entries]);

  const calculateTotalPoints = useCallback(() => {
    return entries.reduce((total, item) => total + (item.points || 0), 0);
  }, [entries]);

  const createPayload = useCallback(() => {
    // Create bidTable array from entries - digit should be string as per API
    const bidTable = entries.map((item) => ({
      digit: String(item.digit).padStart(3, "0"), // Ensure 3-digit format as string
      bid: item.points,
    }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "double_pana",
      type: isStarline ? "open" : gameType,
      bidTable: bidTable,
      totalBid: entries.length,
      totalPoints: calculateTotalPoints(),
    };

    return payload;
  }, [entries, gameType, calculateTotalPoints, marketId, gameTypeParam, isStarline]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (entries.length === 0) return;
    try {
      const action = isStarline ? createStarlineBidAsync(payload) : createBidAsync(payload);
      const response = await dispatch(action).unwrap();
      toastSuccess(response?.message || "Bid submitted successfully");
      setEntries([]);
      setDigit("");
      setPoints("");
    } catch (error: any) {
      toastError(error?.message || "Failed to submit bid");
    }
  }, [entries, dispatch, isStarline]);

  const totalBid = useMemo(() => calculateTotalBids(), [calculateTotalBids]);
  const totalPoints = useMemo(() => calculateTotalPoints(), [calculateTotalPoints]);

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
      title="Double Pana"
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
          DOUBLE Pana
        </Typography> */}

        {/* Input Fields */}
          {/* Select Game Type (hidden for Starline) */}
          {!isStarline && (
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
                IconComponent={() => <Icon icon="mdi:chevron-down" width={24} height={24} style={{ color: "#fff", marginRight: 8 }} />}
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
          )}

          {/* Enter Pana */}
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
              Enter Pana :
            </Typography>
            <TextField
              size="small"
              placeholder="Number"
              value={digit}
              onChange={(e) => handleDigitChange(e.target.value)}
              type="text"
              inputProps={{ maxLength: 3 }}
              error={!!errors.digit}
              helperText={errors.digit}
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
                "& .MuiFormHelperText-root": {
                  margin: 0,
                  textAlign: "right",
                  fontSize: "0.7rem",
                },
              }}
            />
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
              error={!!errors.points}
              helperText={errors.points}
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
                "& .MuiFormHelperText-root": {
                  margin: 0,
                  textAlign: "right",
                  fontSize: "0.7rem",
                },
              }}
            />
          </Box>


        {/* ADD Button */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <Button
            variant="contained"
            onClick={handleAdd}
            sx={{
              bgcolor: "#2e7d32",
              color: "#fff",
              borderRadius: 2,
              px: 6,
              // py: 1,
              fontWeight: 600,
              fontSize: "0.9rem",
              textTransform: "uppercase",
              "&:hover": { bgcolor: "#1b5e20" },
            }}
          >
            ADD
          </Button>
        </Box>

        {/* Bid List Table */}
        <BidListTable
          columns={BID_LIST_COLUMNS}
          entries={entries.map((entry) => ({
            id: entry.id,
            digit: entry.digit,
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
    </Box>
  );
}

