"use client";

import React, { useState, useCallback, useMemo } from "react";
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
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface PannaFamilyEntry {
  id: string;
  pana: string;
  points: number;
  type: string;
}

const PRIMARY = "#5B1A8D";

/**
 * Digit Mapping System
 * Maps each digit to its partner:
 * 0 ↔ 5, 1 ↔ 6, 2 ↔ 7, 3 ↔ 8, 4 ↔ 9
 */
const DIGIT_MAP: Record<string, string> = {
  "0": "5",
  "5": "0",
  "1": "6",
  "6": "1",
  "2": "7",
  "7": "2",
  "3": "8",
  "8": "3",
  "4": "9",
  "9": "4",
};

/**
 * Map a digit to its partner
 */
const mapDigit = (d: string | number): string => {
  const digitStr = String(d);
  return DIGIT_MAP[digitStr] || digitStr;
};

/**
 * Generate the 8-number set from a 3-digit pana
 * Returns array of strings (3-digit each), sorted with zero at the end
 */
const generateSetFromPana = (pana: string): string[] => {
  if (typeof pana !== "string") pana = String(pana);
  if (!/^\d{3}$/.test(pana)) {
    return [pana]; // Return original if invalid
  }

  const A = pana[0];
  const B = pana[1];
  const C = pana[2];
  const A1 = mapDigit(A);
  const B1 = mapDigit(B);
  const C1 = mapDigit(C);

  // Build the 8 results using the specific pattern
  const results = [
    `${A}${B}${C1}`, // A B C'
    `${A}${B}${C}`, // A B C (original)
    `${A}${C}${B1}`, // A C B'
    `${B}${C}${A1}`, // B C A'
    `${B}${A1}${C1}`, // B A' C'
    `${A}${B1}${C1}`, // A B' C'
    `${C}${A1}${B1}`, // C A' B'
    `${A1}${B1}${C1}`, // A' B' C'
  ];

  // Sort each result: non-zero digits first (ascending), then zeros at the end
  const sortedResults = results.map((p) => {
    const digits = p.split("").map(Number);
    return digits
      .sort((x, y) => {
        if (x === 0 && y !== 0) return 1; // Zero goes to end
        if (x !== 0 && y === 0) return -1; // Non-zero goes first
        return x - y; // Both non-zero or both zero, sort normally
      })
      .join("");
  });

  // Remove duplicates and keep order
  const seen = new Set<string>();
  const unique = sortedResults.filter((x) => {
    if (seen.has(x)) return false;
    seen.add(x);
    return true;
  });

  // Sort numerically
  return unique.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
};

export default function PannaFamilyGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "pana_family";

  const [gameType, setGameType] = useState<"Open" | "Close">("Open");
  const [pana, setPana] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<PannaFamilyEntry[]>([]);
  const [panaError, setPanaError] = useState<string>("");

  const handleBack = () => router.back();

  const handleGameTypeChange = (value: string) => {
    setGameType(value as "Open" | "Close");
  };

  const handlePanaChange = (value: string) => {
    const numeric = value.replace(/[^0-9]/g, "");

    // Limit to 3 digits only
    if (numeric.length > 3) {
      return; // Don't allow more than 3 digits
    }

    // Validate: Zero can only be in the last position
    if (numeric.length >= 1 && numeric[0] === "0") {
      setPanaError("Zero can only be in the last position");
      return; // Don't allow zero in first position, don't update input
    }

    if (numeric.length >= 2 && numeric[1] === "0") {
      setPanaError("Zero can only be in the last position");
      return; // Don't allow zero in second position, don't update input
    }

    // Update input value
    setPana(numeric);

    // Clear previous errors if input is being corrected
    if (numeric.length === 0) {
      setPanaError("");
      return;
    }

    // Validate: Must be exactly 3 digits
    if (numeric.length < 3) {
      setPanaError("Please enter exactly 3 digits");
      return;
    }

    // For 3 digits, validate ascending order
    if (numeric.length === 3) {
      const [d1, d2, d3] = numeric.split("").map(Number);

      // Double-check zero position (in case of paste/edit)
      if (d1 === 0 || d2 === 0) {
        setPanaError("Zero can only be in the last position");
        return;
      }

      // Validate ascending order
      // If zero is in last position, allow it (d1 <= d2 is enough)
      // Otherwise, check full ascending order (d1 <= d2 <= d3)
      const isAscending =
        d3 === 0 ? d1 <= d2 : d1 <= d2 && d2 <= d3; // Normal ascending order

      if (!isAscending) {
        setPanaError("Pana must be in ascending order (e.g., 123, 456)");
        return;
      }
    }

    // Valid 3-digit ascending pana
    setPanaError("");
  };

  const handlePointsChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  };

  const handleGenerate = () => {
    // Validation: Check if all required fields are present
    if (!gameType || !pana || !points) {
      alert("Please fill all fields.");
      return;
    }

    // Validation: Must be exactly 3 digits
    if (!pana || pana.length !== 3) {
      alert("Please enter exactly 3 digits");
      return;
    }

    // Validation: Zero can only be in the last position
    if (pana[0] === "0" || pana[1] === "0") {
      alert("Zero can only be in the last position");
      return;
    }

    // Check for pana error (from input validation)
    if (panaError) {
      alert(panaError);
      return;
    }

    // Validation: Must be ascending order
    const [d1, d2, d3] = pana.split("").map(Number);

    // Validate all digits are valid numbers
    if (isNaN(d1) || isNaN(d2) || isNaN(d3)) {
      alert("Please enter valid digits");
      return;
    }

    // Validate ascending order
    const isAscending =
      d3 === 0 ? d1 <= d2 : d1 <= d2 && d2 <= d3; // Normal ascending order

    if (!isAscending) {
      alert("Pana must be in ascending order (e.g., 123, 456)");
      return;
    }

    // Validation: Points
    if (!points || Number(points) <= 0) {
      alert("Please enter valid points.");
      return;
    }

    const panaStr = pana.toString();
    const pointsValue = Number(points);
    const gameTypeUpper = gameType.toUpperCase();

    // Generate the 8-number set from the pana using the pattern
    const panaList = generateSetFromPana(panaStr);

    // Create entries from generated panas
    const generatedEntries: PannaFamilyEntry[] = panaList.map(
      (generatedPana, index) => ({
        id: `${generatedPana}-${gameTypeUpper}-${Date.now()}-${index}`,
        pana: generatedPana,
        points: pointsValue,
        type: gameTypeUpper,
      })
    );

    setEntries(generatedEntries);
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const totalBid = entries.length;
  const totalPoints = entries.reduce((sum, entry) => sum + entry.points, 0);

  const createPayload = useCallback(() => {
    const panaMap: Record<string, number> = {};
    entries.forEach((item) => {
      const panaKey = String(item.pana).padStart(3, "0");
      if (panaMap[panaKey]) {
        panaMap[panaKey] += item.points;
      } else {
        panaMap[panaKey] = item.points;
      }
    });

    const bidTable = Object.keys(panaMap)
      .map((panaKey) => ({
        digit: panaKey,
        bid: panaMap[panaKey],
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "pana_family",
      type: gameType.toLowerCase(),
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [entries, gameType, totalBid, totalPoints]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (entries.length === 0) {
      return;
    }

    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/submit-bid', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload),
      // });
      // const result = await response.json();

      // Clear entries after submission
      setEntries([]);
      setPana("");
      setPoints("");
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [entries]);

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
        title="Panna Family"
          onBack={handleBack}
          showDate={true}
          showTimeLeft={true}
          showBalance={true}
          bidType="close"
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
            PANA FAMILY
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
                  onChange={(e) => handleGameTypeChange(e.target.value)}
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
                  <MenuItem value="Open">Open</MenuItem>
                  <MenuItem value="Close">Close</MenuItem>
                </Select>
              </FormControl>
            </Box>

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
                placeholder="Enter Pana"
                value={pana}
                onChange={(e) => handlePanaChange(e.target.value)}
                type="text"
                inputProps={{ maxLength: 3 }}
                error={!!panaError}
                sx={{
                  flex: 1,
                  maxWidth: 200,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    height: 40,
                    "& fieldset": {
                      borderColor: panaError ? "#d32f2f" : PRIMARY,
                      borderWidth: panaError ? 2 : 1.2,
                    },
                    "&:hover fieldset": {
                      borderColor: panaError ? "#d32f2f" : PRIMARY,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: panaError ? "#d32f2f" : PRIMARY,
                    },
                  },
                  "& .MuiInputBase-input": {
                    fontSize: "0.85rem",
                  },
                }}
              />
            </Box>
            {panaError && (
              <Typography
                sx={{
                  color: "#d32f2f",
                  fontSize: "0.75rem",
                  textAlign: "right",
                  mb: 1,
                  pr: 1,
                }}
              >
                {panaError}
              </Typography>
            )}

            {/* Enter Points */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 2,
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
          </Box>

          {/* GENERATE Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
            <Button
              variant="contained"
              onClick={handleGenerate}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                px: 6,
                // py: 1.5,
                fontWeight: 700,
                fontSize: "0.9rem",
                textTransform: "uppercase",
                minWidth: 200,
                "&:hover": { bgcolor: "#4a148c" },
              }}
            >
              GENERATE
            </Button>
          </Box>

          {/* Bid List Table */}
          <BidListTable
            columns={[
              { key: "pana", label: "PANNA", flex: 1 },
              { key: "points", label: "POINT", flex: 1, align: "center" },
              { key: "type", label: "TYPE", flex: 1, align: "center" },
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
          leftLabel="BIDS"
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

