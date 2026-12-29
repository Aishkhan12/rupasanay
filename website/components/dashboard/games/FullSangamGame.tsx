"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";

interface FullSangamEntry {
  id: string;
  sangam: string;
  points: number;
}

const PRIMARY = "#5B1A8D";

// Validate Pana: 3 digits in ascending order, 0 can be at any position, same digits allowed (112, 122, etc.)
const validatePana = (pana: string): boolean => {
  if (pana.length !== 3) return false;

  // Convert to array of digits
  const digits = pana.split("").map(Number);

  // Check if all are valid digits (0-9)
  if (digits.some((d) => isNaN(d) || d < 0 || d > 9)) return false;

  // If all are zeros, invalid
  if (digits.every((d) => d === 0)) return false;

  // Remove zeros and get non-zero digits in their original order
  const nonZeroDigits = digits.filter((d) => d !== 0);

  // If only one non-zero digit, valid (0 can be anywhere, or all same like 111)
  if (nonZeroDigits.length === 1) return true;

  // If two or more non-zero digits, they must be in ascending order (allowing same digits)
  // Check if they are in ascending order (each next digit is greater than or equal to previous)
  for (let i = 0; i < nonZeroDigits.length - 1; i++) {
    if (nonZeroDigits[i] > nonZeroDigits[i + 1]) {
      return false;
    }
  }

  return true;
};

export default function FullSangamGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "full_sangam";

  const [openPana, setOpenPana] = useState<string>("");
  const [closePana, setClosePana] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<FullSangamEntry[]>([]);
  const [errors, setErrors] = useState({
    openPana: "",
    closePana: "",
    points: "",
  });

  const handleBack = () => router.back();

  // Handle Open Pana input with validation
  const handleOpenPanaChange = (value: string) => {
    // Only allow digits
    const numericText = value.replace(/[^0-9]/g, "");

    // Limit to 3 digits
    if (numericText.length <= 3) {
      // If user has entered 3 digits, validate immediately
      if (numericText.length === 3) {
        if (validatePana(numericText)) {
          // Valid pana - allow it
          setOpenPana(numericText);
          setErrors((prev) => ({ ...prev, openPana: "" }));
        } else {
          // Invalid pana - don't update, show error
          setErrors((prev) => ({
            ...prev,
            openPana: "Must be 3 digits in ascending order",
          }));
          // Don't update the input if invalid
          return;
        }
      } else {
        // Less than 3 digits - allow typing
        setOpenPana(numericText);
        // Clear error if user is still typing
        if (numericText.length < 3) {
          setErrors((prev) => ({ ...prev, openPana: "" }));
        }
      }
    }
  };

  // Handle Close Pana input with validation
  const handleClosePanaChange = (value: string) => {
    // Only allow digits
    const numericText = value.replace(/[^0-9]/g, "");

    // Limit to 3 digits
    if (numericText.length <= 3) {
      // If user has entered 3 digits, validate immediately
      if (numericText.length === 3) {
        if (validatePana(numericText)) {
          // Valid pana - allow it
          setClosePana(numericText);
          setErrors((prev) => ({ ...prev, closePana: "" }));
        } else {
          // Invalid pana - don't update, show error
          setErrors((prev) => ({
            ...prev,
            closePana: "Must be 3 digits in ascending order",
          }));
          // Don't update the input if invalid
          return;
        }
      } else {
        // Less than 3 digits - allow typing
        setClosePana(numericText);
        // Clear error if user is still typing
        if (numericText.length < 3) {
          setErrors((prev) => ({ ...prev, closePana: "" }));
        }
      }
    }
  };

  // Handle Points input with validation
  const handlePointsChange = (value: string) => {
    const numericText = value.replace(/[^0-9]/g, "");
    setPoints(numericText);
    // Clear error when user types
    if (numericText.length > 0) {
      setErrors((prev) => ({ ...prev, points: "" }));
    }
  };

  const handleAdd = () => {
    // Reset errors
    const newErrors = { openPana: "", closePana: "", points: "" };

    // Validate open pana
    if (!openPana || openPana.length !== 3) {
      newErrors.openPana = "Please enter 3 digits";
      setErrors(newErrors);
      return;
    }

    if (!validatePana(openPana)) {
      newErrors.openPana = "Must be 3 digits in ascending order";
      setErrors(newErrors);
      return;
    }

    // Validate close pana
    if (!closePana || closePana.length !== 3) {
      newErrors.closePana = "Please enter 3 digits";
      setErrors(newErrors);
      return;
    }

    if (!validatePana(closePana)) {
      newErrors.closePana = "Must be 3 digits in ascending order";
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
    setErrors({ openPana: "", closePana: "", points: "" });

    // Format: "openPana-closePana" (e.g., "124-258")
    const sangamFormat = `${openPana}-${closePana}`;
    const pointsValue = pointsNum;

    // Check if entry already exists
    const existingIndex = entries.findIndex(
      (e) => e.sangam === sangamFormat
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
          id: `${sangamFormat}-${Date.now()}-${Math.random()}`,
          sangam: sangamFormat,
          points: pointsValue,
        },
      ]);
    }

    // Clear inputs after adding
    setOpenPana("");
    setClosePana("");
    setPoints("");
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const totalBid = entries.length;
  const totalPoints = entries.reduce((sum, entry) => sum + entry.points, 0);

  const createPayload = useCallback(() => {
    const sangamMap: Record<string, number> = {};
    entries.forEach((item) => {
      if (sangamMap[item.sangam]) {
        sangamMap[item.sangam] += item.points;
      } else {
        sangamMap[item.sangam] = item.points;
      }
    });

    const bidTable = Object.keys(sangamMap)
      .map((sangamKey) => ({
        digit: sangamKey,
        bid: sangamMap[sangamKey],
      }))
      .sort((a, b) => a.digit.localeCompare(b.digit));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "full_sangam",
      type: "open",
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [entries, totalBid, totalPoints]);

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
          title="FULL SANGAM"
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
            FULL SANGAM
          </Typography> */}

          {/* Input Fields */}
          <Box >
            {/* Open Pana Input */}
            <Box sx={{ mb: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  bgcolor: "#fff",
                  borderRadius: 2,
                  border: errors.openPana ? "2px solid #d32f2f" : "1px solid #e0e0e0",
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
                    minWidth: 140,
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    Enter Open Pana
                  </Typography>
                </Box>
                <TextField
                  size="small"
                  placeholder="Enter Open Pana"
                  value={openPana}
                  onChange={(e) => handleOpenPanaChange(e.target.value)}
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
              {errors.openPana && (
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "0.75rem",
                    mt: 0.5,
                    textAlign: "right",
                  }}
                >
                  {errors.openPana}
                </Typography>
              )}
            </Box>

            {/* Close Pana Input */}
            <Box sx={{ mb: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  bgcolor: "#fff",
                  borderRadius: 2,
                  border: errors.closePana ? "2px solid #d32f2f" : "1px solid #e0e0e0",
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
                    minWidth: 140,
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    Enter Close Pana
                  </Typography>
                </Box>
                <TextField
                  size="small"
                  placeholder="Enter Close Pana"
                  value={closePana}
                  onChange={(e) => handleClosePanaChange(e.target.value)}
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
              {errors.closePana && (
                <Typography
                  sx={{
                    color: "#d32f2f",
                    fontSize: "0.75rem",
                    mt: 0.5,
                    textAlign: "right",
                  }}
                >
                  {errors.closePana}
                </Typography>
              )}
            </Box>

            {/* Points Input */}
            <Box sx={{ mb: 1 }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  bgcolor: "#fff",
                  borderRadius: 2,
                  border: errors.points ? "2px solid #d32f2f" : "1px solid #e0e0e0",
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
                    minWidth: 140,
                  }}
                >
                  <Typography
                    sx={{
                      color: "#fff",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                    }}
                  >
                    Enter Points
                  </Typography>
                </Box>
                <TextField
                  size="small"
                  placeholder="Enter Points"
                  value={points}
                  onChange={(e) => handlePointsChange(e.target.value)}
                  type="text"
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
                fontSize: "0.85rem",
                textTransform: "none",
                minWidth: 200,
                "&:hover": { bgcolor: "#1b5e20" },
              }}
            >
              Add
            </Button>
          </Box>

          {/* Table Header */}
          <Box
            sx={{
              bgcolor: PRIMARY,
              borderRadius: 2,
              px: 2,
              py: 1,
              mb: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#fff",
              fontSize: "0.85rem",
              fontWeight: 600,
            }}
          >
            <Box sx={{ flex: 1 }}>Sangam</Box>
            <Box sx={{ flex: 1, textAlign: "center" }}>Point</Box>
            <Box sx={{ minWidth: 60, textAlign: "right" }}>Delete</Box>
          </Box>

          {/* Entries List or No Data */}
          {entries.length === 0 ? (
            <Box
              sx={{
                textAlign: "center",
                py: 4,
                color: "#999",
                fontSize: "0.85rem",
              }}
            >
              No data found
            </Box>
          ) : (
            <Box>
              {entries.map((entry) => (
                <Box
                  key={entry.id}
                  sx={{
                    bgcolor: "#f5f5f5",
                    borderRadius: 1,
                    mb: 1,
                    px: 2,
                    py: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    sx={{
                      flex: 1,
                      fontWeight: 600,
                      color: PRIMARY,
                      fontSize: "0.8rem",
                    }}
                  >
                    {entry.sangam}
                  </Typography>
                  <Typography
                    sx={{
                      flex: 1,
                      textAlign: "center",
                      fontWeight: 500,
                      fontSize: "0.8rem",
                    }}
                  >
                    {entry.points}
                  </Typography>
                  <Box
                    sx={{
                      minWidth: 60,
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <IconButton
                      aria-label="delete"
                      onClick={() => handleRemoveEntry(entry.id)}
                      sx={{
                        color: "#b00000",
                        p: 0.5,
                        "& svg": {
                          fontSize: "1.1rem",
                        },
                      }}
                    >
                      <Icon icon="mdi:delete" width={24} height={24} />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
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

