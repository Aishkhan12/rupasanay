"use client";

import React, { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Container,
  TextField,
  Typography,
} from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface JodiBid {
  id: string;
  jodi: string;
  points: number;
}

const PRIMARY = "#5B1A8D";

export default function JodiDigitBulkGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;

  const [points, setPoints] = useState<string>("");
  const [jodiDigit, setJodiDigit] = useState<string>("");
  const [bids, setBids] = useState<JodiBid[]>([]);
  const jodiDigitInputRef = useRef<HTMLInputElement | null>(null);

  const handleBack = () => router.back();

  const handlePointsChange = useCallback((value: string) => {
    setPoints(value.replace(/\D/g, ""));
  }, []);

  const handleJodiDigitChange = useCallback((value: string) => {
    setJodiDigit(value.replace(/\D/g, "").slice(0, 2));
  }, []);

  const handleAdd = useCallback(() => {
    if (jodiDigit.length === 2 && points && Number(points) > 0) {
      setBids((prev) => [
        ...prev,
        {
          id: `${jodiDigit}-${Date.now()}-${prev.length}`,
          jodi: jodiDigit.padStart(2, "0"),
          points: Number(points),
        },
      ]);
      setJodiDigit("");
      // Points stays filled so the next entry can reuse it
      jodiDigitInputRef.current?.focus();
    }
  }, [jodiDigit, points]);

  // Auto-add the row once both fields are filled (no ADD button).
  // Debounced so multi-digit point values are added only once.
  useEffect(() => {
    if (jodiDigit.length === 2 && points && Number(points) > 0) {
      const timer = setTimeout(() => {
        handleAdd();
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [jodiDigit, points, handleAdd]);

  const handleRemoveBid = useCallback((bidId: string) => {
    setBids((prev) => prev.filter((b) => b.id !== bidId));
  }, []);

  const totalPoints = useMemo(
    () => bids.reduce((sum, bid) => sum + bid.points, 0),
    [bids]
  );
  const totalBid = useMemo(() => bids.length, [bids]);

  const createPayload = useCallback(() => {
    // Send the rows exactly as shown in the table (no aggregation)
    const bidTable = bids.map((bid) => ({
      digit: String(bid.jodi).padStart(2, "0"),
      bid: bid.points,
    }));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "",
      type: "open",
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [bids, totalBid, totalPoints, marketId, gameTypeParam]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (bids.length === 0) {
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

      // Clear bids after submission
      setBids([]);
      setJodiDigit("");
      setPoints("");
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [bids]);

  const payload = useMemo(() => {
    if (bids.length === 0) return null;
    return createPayload();
  }, [bids, createPayload]);

  const inputSx = {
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
  };

  const labelSx = {
    color: PRIMARY,
    fontWeight: 600,
    fontSize: "0.85rem",
    minWidth: 120,
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#f5f5f5",
          pt: { xs: 13, sm: 13 },
          pb: { xs: 9, sm: 10 },
          maxWidth: 425,
          width: "100%",
        }}
      >
      <GameAppBar    
      title="Jodi Digit Bulk"    
        onBack={handleBack}
        showDate={true}
        showTimeLeft={true}
        showBalance={true}
        bidType="close"
      />

      <Container
        maxWidth={false}
        sx={{
          mx: "auto",
          px: { xs: 1.5, sm: 2.5 },
          // py: { xs: 2, sm: 3 },
        }}
      >
        {/* Title */}
        {/* <Typography
          sx={{
            textAlign: "center",
            fontWeight: 700,
            color: PRIMARY,
            mt: { xs: 0.5, sm: 1 },
            mb: { xs: 1, sm: 2 },
            fontSize: { xs: "1rem", sm:"1.2rem" },
          }}
        >
          Jodi Digit Bulk
        </Typography> */}

        {/* Input Fields */}
        <Box sx={{ mb: 2 }}>
          {/* Enter Points */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography sx={labelSx}>Enter Points :</Typography>
            <TextField
              size="small"
              placeholder="Points"
              value={points}
              onChange={(e) => handlePointsChange(e.target.value)}
              type="text"
              inputProps={{ inputMode: "numeric" }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
              sx={inputSx}
            />
          </Box>

          {/* Enter Jodi Digit */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography sx={labelSx}>Enter Jodi Digit :</Typography>
            <TextField
              size="small"
              placeholder="Number"
              value={jodiDigit}
              onChange={(e) => handleJodiDigitChange(e.target.value)}
              type="text"
              inputRef={jodiDigitInputRef}
              inputProps={{ maxLength: 2, inputMode: "numeric" }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAdd();
              }}
              sx={inputSx}
            />
          </Box>
        </Box>

        {/* Bid List Table */}
       <BidListTable
          columns={[
            { key: "jodi", label: "Digit", minWidth: 60 },
            { key: "points", label: "Points", flex: 1, align: "center" },
            { key: "action", label: "Action", minWidth: 60, align: "right" },
          ]}
          entries={bids}
          onDelete={handleRemoveBid}
          primaryColor={PRIMARY}
          emptyMessage="No bids added yet"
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
        buttonBackgroundColor="#b00000"
        buttonHoverColor="#900000"
        buttonDisabled={totalBid === 0}
      />
      </Box>
    </Box>
  );
}
