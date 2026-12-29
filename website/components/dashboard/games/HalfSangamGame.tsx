"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface HalfSangamEntry {
  id: string;
  sangam: string;
  points: number;
  type: string;
}

const PRIMARY = "#5B1A8D";

// SP (Single Pana) data mapped by digit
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

// Create a set of all valid pana numbers from SP, DP, and TP
const getAllValidPana = (): Set<number> => {
  const validSet = new Set<number>();

  // Add all SP pana numbers
  Object.values(SP_BY_DIGIT).forEach((numbers) => {
    numbers.forEach((num) => validSet.add(num));
  });

  // Add all DP pana numbers
  Object.values(DP_BY_DIGIT).forEach((numbers) => {
    numbers.forEach((num) => validSet.add(num));
  });

  // Add all TP pana numbers (convert strings to numbers, handle 000)
  Object.values(TP_BY_DIGIT).forEach((numbers) => {
    numbers.forEach((num) => {
      const panaNum = num === "000" ? 0 : parseInt(num);
      validSet.add(panaNum);
    });
  });

  return validSet;
};

const VALID_PANA = getAllValidPana();

// Validate Pana: Only allow specific 3-digit pana numbers from SP/DP/TP arrays
const validatePana = (pana: string): boolean => {
  if (pana.length !== 3) return false;

  // Convert to number (handle 000 case)
  const panaNum = pana === "000" ? 0 : parseInt(pana);

  // Check if it's in the valid pana set
  return VALID_PANA.has(panaNum);
};

export default function HalfSangamGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "half_sangam";

  const [gameType, setGameType] = useState<"Open" | "Close">("Close");
  const [digit, setDigit] = useState<string>("");
  const [panna, setPanna] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<HalfSangamEntry[]>([]);
  const [errors, setErrors] = useState({
    digit: "",
    panna: "",
    points: "",
  });

  const handleBack = () => router.back();

  const handleGameTypeChange = (
    event: React.MouseEvent<HTMLElement> | null,
    newType: "Open" | "Close" | null
  ) => {
    if (newType !== null) {
      setGameType(newType);
      // Clear inputs when switching type
      setDigit("");
      setPanna("");
    }
  };

  const handleDigitChange = (value: string) => {
    // Only allow single digit (0-9)
    const numericValue = value.replace(/\D/g, "").slice(0, 1);
    setDigit(numericValue);
    // Clear error when valid digit is entered
    if (numericValue.length === 1) {
      setErrors((prev) => ({ ...prev, digit: "" }));
    }
  };

  const handlePannaChange = (value: string) => {
    // Only allow digits
    const numericText = value.replace(/[^0-9]/g, "");

    // Limit to 3 digits
    if (numericText.length <= 3) {
      // If user has entered 3 digits, validate immediately
      if (numericText.length === 3) {
        if (validatePana(numericText)) {
          // Valid pana - allow it
          setPanna(numericText);
          setErrors((prev) => ({ ...prev, panna: "" }));
        } else {
          // Invalid pana - don't update, show error
          setErrors((prev) => ({
            ...prev,
            panna: "Please enter a valid 3-digit pana number",
          }));
          // Don't update the input if invalid
          return;
        }
      } else {
        // Less than 3 digits - allow typing
        setPanna(numericText);
        // Clear error if user is still typing
        if (numericText.length < 3) {
          setErrors((prev) => ({ ...prev, panna: "" }));
        }
      }
    }
  };

  const handlePointsChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
    // Clear error when user types
    if (numericValue.length > 0) {
      setErrors((prev) => ({ ...prev, points: "" }));
    }
  };

  const handleAdd = () => {
    // Reset errors
    const newErrors = { digit: "", panna: "", points: "" };

    // Validate digit (0-9, single digit)
    if (!digit || digit.length !== 1) {
      newErrors.digit = "Please enter a single digit (0-9)";
      setErrors(newErrors);
      return;
    }

    const digitNum = parseInt(digit);
    if (isNaN(digitNum) || digitNum < 0 || digitNum > 9) {
      newErrors.digit = "Please enter a valid digit (0-9)";
      setErrors(newErrors);
      return;
    }

    // Validate pana (3 digits in valid pana list)
    if (!panna || panna.length !== 3) {
      newErrors.panna = "Please enter 3 digits";
      setErrors(newErrors);
      return;
    }

    if (!validatePana(panna)) {
      newErrors.panna = "Please enter a valid 3-digit pana number";
      setErrors(newErrors);
      return;
    }

    // Validate points
    if (!points || points.trim() === "") {
      newErrors.points = "Please enter points";
      setErrors(newErrors);
      return;
    }

    const pointsNum = parseInt(points);
    if (isNaN(pointsNum) || pointsNum <= 0) {
      newErrors.points = "Please enter valid points (greater than 0)";
      setErrors(newErrors);
      return;
    }

    // All validations passed
    setErrors({ digit: "", panna: "", points: "" });

    // Format sangam based on game type: Open = "pana-digit (HSA)", Close = "digit-pana (HSB)"
    const sangamFormat =
      gameType === "Open"
        ? `${panna}-${digit} (HSA)`
        : `${digit}-${panna} (HSB)`;

    const pointsValue = pointsNum;
    const entryType = gameType.toUpperCase();

    // Check if entry already exists
    const existingIndex = entries.findIndex(
      (e) => e.sangam === sangamFormat && e.type === entryType
    );

    if (existingIndex !== -1) {
      // Update existing entry by adding points
      const updatedEntries = [...entries];
      updatedEntries[existingIndex] = {
        ...updatedEntries[existingIndex],
        points: updatedEntries[existingIndex].points + pointsValue,
      };
      setEntries(updatedEntries);
    } else {
      // Create new entry
      setEntries([
        ...entries,
        {
          id: `${sangamFormat}-${entryType}-${Date.now()}-${Math.random()}`,
          sangam: sangamFormat,
          points: pointsValue,
          type: entryType,
        },
      ]);
    }

    // Clear inputs after adding
    setDigit("");
    setPanna("");
    setPoints("");
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const totalBid = entries.length;
  const totalPoints = entries.reduce((sum, entry) => sum + entry.points, 0);

  const createPayload = useCallback(() => {
    const bidTable = entries.map((item) => ({
      digit: item.sangam,
      bid: item.points,
    }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "half_sangam",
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
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [entries]);

  const payload = useMemo(() => {
    if (entries.length === 0) return null;
    return createPayload();
  }, [entries, createPayload]);

  // Get the button text based on game type
  const getButtonText = () => {
    if (gameType === "Open") {
      return "Open Digit Close Pana";
    } else {
      return "Close Digit Open Pana";
    }
  };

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
          title="HALF SANGAM"
          onBack={handleBack}
          showDate={true}
          showTimeLeft={true}
          showBalance={true}
          bidType={gameType.toLowerCase() as "open" | "close"}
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
              mb: 1,
              fontSize: "1.2rem",
            }}
          >
            HALF SANGAM
          </Typography> */}

          {/* Open/Close Toggle */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                bgcolor: "#F3ECF8",
                borderRadius: 999,
                p: "4px",
                boxShadow: "0 6px 16px rgba(91, 26, 141, 0.14)",
                width: "fit-content",
              }}
            >
              {(["Open", "Close"] as const).map((option) => {
                const selected = gameType === option;
                return (
                  <Box
                    key={option}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleGameTypeChange(null, option)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleGameTypeChange(null, option);
                      }
                    }}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 1,
                      px: 3.5,
                      py: 1,
                      minWidth: 128,
                      cursor: "pointer",
                      borderRadius: 999,
                      bgcolor: selected ? PRIMARY : "transparent",
                      boxShadow: selected
                        ? "0 2px 8px rgba(91, 26, 141, 0.28)"
                        : "none",
                      transition: "all 0.2s",
                    }}
                  >
                    <Icon
                      icon="mdi:circle-outline"
                      width={18}
                      height={18}
                      color={selected ? "#fff" : PRIMARY}
                    />
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: "0.9rem",
                        color: selected ? "#fff" : PRIMARY,
                      }}
                    >
                      {option}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </Box>

          {/* Instructional Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Button
              variant="contained"
              disabled
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                px: 4,
                // py: 1,
                fontWeight: 600,
                fontSize: "0.85rem",
                textTransform: "none",
                "&.Mui-disabled": {
                  bgcolor: PRIMARY,
                  color: "#fff",
                },
              }}
            >
              {getButtonText()}
            </Button>
          </Box>

          {/* Input Fields */}
          <Box >
            {/* Digit and Panna Inputs Side by Side */}
            <Box
              sx={{
                display: "flex",
                gap: 2,
                mb: 1,
              }}
            >
              {/* Digit Input */}
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "#fff",
                    borderRadius: 2,
                    border: errors.digit ? "2px solid #d32f2f" : "1px solid #e0e0e0",
                    overflow: "hidden",
                    height: 40,
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: PRIMARY,
                      px: 2,
                      py: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: 55,
                    }}
                  >
                    <Typography
                      sx={{
                        color: "#fff",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                      }}
                    >
                      Digit
                    </Typography>
                  </Box>
                  <TextField
                    size="small"
                    placeholder="Enter Open Digit"
                    value={digit}
                    onChange={(e) => handleDigitChange(e.target.value)}
                    type="text"
                    inputProps={{ maxLength: 1 }}
                    fullWidth
                    variant="standard"
                    InputProps={{
                      disableUnderline: true,
                    }}
                    sx={{
                      px: 1,
                      "& .MuiInputBase-root": {
                        fontSize: "0.85rem",
                      },
                      "& .MuiInputBase-input": {
                        fontSize: "0.85rem",
                        color: "#333",
                        py: 0,
                      },
                    }}
                  />
                </Box>
                {errors.digit && (
                  <Typography
                    sx={{
                      color: "#d32f2f",
                      fontSize: "0.75rem",
                      mt: 0.5,
                      textAlign: "right",
                    }}
                  >
                    {errors.digit}
                  </Typography>
                )}
              </Box>

              {/* Panna Input */}
              <Box sx={{ flex: 1 }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "#fff",
                    borderRadius: 2,
                    border: errors.panna ? "2px solid #d32f2f" : "1px solid #e0e0e0",
                    overflow: "hidden",
                    height: 40,
                  }}
                >
                  <Box
                    sx={{
                      bgcolor: PRIMARY,
                      px: 2,
                      py: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: 55,
                    }}
                  >
                    <Typography
                      sx={{
                        color: "#fff",
                        fontWeight: 600,
                        fontSize: "0.85rem",
                      }}
                    >
                      Panna
                    </Typography>
                  </Box>
                  <TextField
                    size="small"
                    placeholder="Enter Close Pana"
                    value={panna}
                    onChange={(e) => handlePannaChange(e.target.value)}
                    type="text"
                    inputProps={{ maxLength: 3 }}
                    fullWidth
                    variant="standard"
                    InputProps={{
                      disableUnderline: true,
                    }}
                    sx={{
                      px: 1,
                      "& .MuiInputBase-root": {
                        fontSize: "0.85rem",
                      },
                      "& .MuiInputBase-input": {
                        fontSize: "0.85rem",
                        color: "#333",
                        py: 0,
                      },
                    }}
                  />
                </Box>
                {errors.panna && (
                  <Typography
                    sx={{
                      color: "#d32f2f",
                      fontSize: "0.75rem",
                      mt: 0.5,
                      textAlign: "right",
                    }}
                  >
                    {errors.panna}
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Points Input */}
              <Box sx={{ mb: 1 }} >
              <TextField
                size="small"
                placeholder="Enter Points"
                value={points}
                onChange={(e) => handlePointsChange(e.target.value)}
                type="text"
                fullWidth
                error={!!errors.points}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    height: 40,
                    "& fieldset": {
                      borderColor: errors.points ? "#d32f2f" : "#e0e0e0",
                      borderWidth: errors.points ? 2 : 1,
                    },
                    "&:hover fieldset": {
                      borderColor: errors.points ? "#d32f2f" : "#bdbdbd",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: errors.points ? "#d32f2f" : PRIMARY,
                    },
                  },
                  "& .MuiInputBase-input": {
                    fontSize: "0.85rem",
                  },
                }}
              />
              {errors.points && (
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "0.75rem",
                    mt: 0.5,
                    textAlign: "right",
                  }}
                >
                  {errors.points}
                </Typography>
              )}
            </Box>
          </Box>

          {/* ADD Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Button
              variant="contained"
              onClick={handleAdd}
              sx={{
                bgcolor: "#2e7d32",
                color: "#fff",
                borderRadius: 2,
                px: 6,
                // py: 1.5,
                fontWeight: 600,
                fontSize: "0.9rem",
                textTransform: "none",
                minWidth: 200,
                "&:hover": { bgcolor: "#1b5e20" },
              }}
            >
              Add
            </Button>
          </Box>

          {/* Bid List Table */}
          <BidListTable
            columns={[
              { key: "sangam", label: "Sangam", minWidth: 100 },
              { key: "points", label: "Point", flex: 1, align: "center" },
              { key: "type", label: "Type", minWidth: 60, align: "center" },
              { key: "action", label: "Delete", minWidth: 60, align: "right" },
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

