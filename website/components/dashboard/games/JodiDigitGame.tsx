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
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface JodiEntry {
  id: string;
  digit: string;
  points: number;
}

const PRIMARY = "#5B1A8D";

export default function JodiDigitGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;

  const [jodiDigit, setJodiDigit] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<JodiEntry[]>([]);

  const handleBack = () => router.back();

  const handleJodiDigitChange = useCallback((value: string) => {
    const numericValue = value.replace(/\D/g, "").slice(0, 2);
    setJodiDigit(numericValue);
  }, []);

  const handlePointsChange = useCallback((value: string) => {
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  }, []);

  const handleAdd = useCallback(() => {
    if (!jodiDigit) {
      alert("Please enter a Jodi Digit.");
      return;
    }

    const pointsValue = Number(points);
    if (!points || pointsValue <= 0) {
      alert("Please enter valid points.");
      return;
    }

    const paddedDigit = jodiDigit.padStart(2, "0");
    const existingIndex = entries.findIndex((e) => e.digit === paddedDigit);

    if (existingIndex !== -1) {
      // Update existing entry by adding points
      setEntries((prev) => {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          points: updated[existingIndex].points + pointsValue,
        };
        return updated;
      });
    } else {
      // Create new entry
      setEntries((prev) => [
        ...prev,
        {
          id: `${paddedDigit}-${Date.now()}`,
          digit: paddedDigit,
          points: pointsValue,
        },
      ]);
    }

    // Clear inputs
    setJodiDigit("");
    setPoints("");
  }, [jodiDigit, points, entries]);

  const handleRemoveEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const totalBid = useMemo(() => entries.length, [entries]);
  const totalPoints = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.points, 0),
    [entries]
  );

  const createPayload = useCallback(() => {
    const jodiMap: Record<string, number> = {};
    entries.forEach((item) => {
      const jodiKey = String(item.digit).padStart(2, "0");
      if (jodiMap[jodiKey]) {
        jodiMap[jodiKey] += item.points;
      } else {
        jodiMap[jodiKey] = item.points;
      }
    });

    const bidTable = Object.keys(jodiMap)
      .map((jodiKey) => ({
        digit: jodiKey,
        bid: jodiMap[jodiKey],
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "",
      type: "open",
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [entries, totalBid, totalPoints, marketId, gameTypeParam]);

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
      title="Jodi Digit"     
        onBack={handleBack}
        showDate={true}
        showTimeLeft={true}
        showBalance={true}
        bidType="close"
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
          Jodi Digit
        </Typography> */}

        {/* Input Fields */}
        <Box sx={{ mb: 2 }}>
          {/* Enter Jodi Digit */}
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
              Enter Jodi Digit :
            </Typography>
            <TextField
              size="small"
              placeholder="Number"
              value={jodiDigit}
              onChange={(e) => handleJodiDigitChange(e.target.value)}
              type="text"
              inputProps={{ maxLength: 2 }}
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
        </Box>

        {/* ADD Button */}
        <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
          <Button
            variant="contained"
            onClick={handleAdd}
            sx={{
              bgcolor: "#2e7d32",
              color: "#fff",
              borderRadius: 2,
              px: 6,
              py: 1,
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
          columns={[
            { key: 'digit', label: 'Digit', minWidth: 60 },
            { key: 'points', label: 'Points', flex: 1, align: 'center' },
            { key: 'action', label: 'Action', minWidth: 60, align: 'right' },
          ]}
          entries={entries}
          onDelete={handleRemoveEntry}
          primaryColor={PRIMARY}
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

