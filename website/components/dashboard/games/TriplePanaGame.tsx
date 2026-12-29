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
  gameMode: GameOpenClose;
}

const PRIMARY = "#5B1A8D";

// Valid triple pana numbers
const VALID_TRIPLE_PANA = [
  111, 222, 333, 444, 555, 666, 777, 888, 999, 0, // 0 represents 000
];

// Check if a digit string is a valid triple pana
const isValidTriplePana = (digitStr: string): boolean => {
  const num = parseInt(digitStr) || 0;
  // Handle 000 case
  if (digitStr === "000" || (digitStr === "0" && num === 0)) {
    return VALID_TRIPLE_PANA.includes(0);
  }
  return VALID_TRIPLE_PANA.includes(num);
};

const BID_LIST_COLUMNS = [
  { key: "digit", label: "Pana", minWidth: 80 },
  { key: "points", label: "Points", flex: 1, align: "center" as const },
  { key: "gameMode", label: "Type", minWidth: 60, align: "center" as const },
  { key: "action", label: "Action", minWidth: 60, align: "right" as const },
];

export default function TriplePanaGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const isStarline = searchParams.get("isStarline") === "1";
  const dispatch = useAppDispatch();

  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [digit, setDigit] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [errors, setErrors] = useState({
    digit: "",
    points: "",
  });
  const [tableData, setTableData] = useState<PanaEntry[]>([]);

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback((event: SelectChangeEvent) => {
    setGameType(event.target.value as GameOpenClose);
  }, []);

  // Validate 3-digit input against valid triple pana list
  const handleDigitChange = useCallback((value: string) => {
    const numericValue = value.replace(/[^0-9]/g, "");
    if (numericValue.length === 0) {
      setDigit("");
      setErrors((prev) => ({ ...prev, digit: "" }));
      return;
    }

    // Limit to 3 digits
    if (numericValue.length <= 3) {
      // Check if it's a valid triple pana (must be 3 digits and in the valid list)
      if (numericValue.length === 3) {
        setDigit(numericValue); // Always update to show what user typed
        if (isValidTriplePana(numericValue)) {
          setErrors((prev) => ({ ...prev, digit: "" }));
        } else {
          // Show error for invalid triple pana
          setErrors((prev) => ({
            ...prev,
            digit: "Please enter a valid triple pana (000, 111, 222, etc.)",
          }));
        }
      } else {
        // Allow partial input while typing (1 or 2 digits)
        // But only if it could potentially become a valid triple pana
        const firstDigit = numericValue[0];
        const allSame = numericValue.split("").every((d) => d === firstDigit);
        if (allSame) {
          setDigit(numericValue);
          setErrors((prev) => ({ ...prev, digit: "" }));
        } else {
          setDigit(numericValue); // Still update to show what user typed
          setErrors((prev) => ({
            ...prev,
            digit: "All digits must be the same (e.g., 111, 222)",
          }));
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
    } else if (!isValidTriplePana(digit)) {
      newErrors.digit = "Please enter a valid triple pana (000, 111, 222, etc.)";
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

    // Add entry
    const newEntry: PanaEntry = {
      id: `${Date.now()}_${Math.random()}`,
      digit: digit,
      points: parseInt(points) || 0,
      gameMode: gameType,
    };
    setTableData((prev) => [...prev, newEntry]);

    // Clear inputs and errors
    setDigit("");
    setPoints("");
    setErrors({ digit: "", points: "" });
  }, [digit, points, gameType]);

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
    // Create bidTable array from table data - digit should be string as per API
    // Handle 000 case specially
    const bidTable = tableData.map((item) => ({
      digit: item.digit === "0" ? "000" : String(item.digit).padStart(3, "0"), // Ensure 3-digit format as string
      bid: item.points,
    }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "triple_pana",
      type: isStarline ? "open" : gameType,
      bidTable: bidTable,
      totalBid: tableData.length,
      totalPoints: calculateTotalPoints(),
    };

    return payload;
  }, [tableData, gameType, calculateTotalPoints, marketId, gameTypeParam, isStarline]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (tableData.length === 0) return;
    try {
      const action = isStarline ? createStarlineBidAsync(payload) : createBidAsync(payload);
      const response = await dispatch(action).unwrap();
      toastSuccess(response?.message || "Bid submitted successfully");
      setTableData([]);
      setDigit("");
      setPoints("");
    } catch (error: any) {
      toastError(error?.message || "Failed to submit bid");
    }
  }, [tableData, dispatch, isStarline]);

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
      title="Triple Pana"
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
          Triple Pana
        </Typography> */}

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

        {/* ADD Button - Green, Aligned to Right */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            mb: 1,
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
              // py: 1,
              fontSize: "0.9rem",
              fontWeight: 700,
              textTransform: "uppercase",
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
            digit: entry.digit === "0" ? "000" : entry.digit.padStart(3, "0"),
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
