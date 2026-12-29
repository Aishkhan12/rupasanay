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
type PanaKind = "SP" | "DP" | "TP" | "--";

interface PanaEntry {
  id: string;
  pana: string;
  points: number;
  panaType: PanaKind;
  gameType: GameOpenClose;
}

const PRIMARY = "#5B1A8D";

const classifyPana = (raw: string): PanaKind => {
  const pana = raw.padStart(3, "0").slice(0, 3);
  if (pana.length !== 3) return "--";
  const [a, b, c] = pana.split("");
  if (a === b && b === c) return "TP"; // Triple Pana
  if (a === b || a === c || b === c) return "DP"; // Double Pana
  return "SP"; // Single Pana
};

export default function SinglePanaGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || undefined;
  const isStarline = searchParams.get("isStarline") === "1";
  const dispatch = useAppDispatch();

  const [gameType, setGameType] = useState<GameOpenClose>("open");
  const [pana, setPana] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<PanaEntry[]>([]);

  const handleBack = useCallback(() => router.back(), [router]);

  const handleGameTypeChange = useCallback((event: SelectChangeEvent) => {
    setGameType(event.target.value as GameOpenClose);
  }, []);

  const handlePanaChange = useCallback((value: string) => {
    // Only allow numbers, max 3 digits (for pana)
    const numericValue = value.replace(/\D/g, "").slice(0, 3);
    setPana(numericValue);
  }, []);

  const handlePointsChange = useCallback((value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  }, []);

  const handleAdd = useCallback(() => {
    if (!pana) {
      return;
    }

    const pointsValue = Number(points);
    if (!points || pointsValue <= 0) {
      return;
    }

    const paddedPana = pana.padStart(3, "0");
    const existingIndex = entries.findIndex(
      (e) => e.pana === paddedPana && e.gameType === gameType
    );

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
      const panaType = classifyPana(pana);
      setEntries((prev) => [
        ...prev,
        {
          id: `${paddedPana}-${gameType}-${Date.now()}`,
          pana: paddedPana,
          points: pointsValue,
          panaType,
          gameType,
        },
      ]);
    }

    // Clear inputs
    setPana("");
    setPoints("");
  }, [pana, points, entries, gameType]);

  const handleRemoveEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const totalBid = useMemo(() => entries.length, [entries]);
  const totalPoints = useMemo(
    () => entries.reduce((sum, entry) => sum + entry.points, 0),
    [entries]
  );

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
      gameType: gameTypeParam || "single_pana",
      type: isStarline ? "open" : gameType,
      bidTable: bidTable,
      totalBid: bidTable.length,
      totalPoints: totalPoints,
    };

    return payload;
  }, [entries, gameType, totalPoints, marketId, gameTypeParam, isStarline]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (entries.length === 0) return;
    try {
      const action = isStarline ? createStarlineBidAsync(payload) : createBidAsync(payload);
      const response = await dispatch(action).unwrap();
      toastSuccess(response?.message || "Bid submitted successfully");
      setEntries([]);
      setPana("");
      setPoints("");
    } catch (error: any) {
      toastError(error?.message || "Failed to submit bid");
    }
  }, [entries, dispatch, isStarline]);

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
      title="Single Pana"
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
          Single Pana
        </Typography> */}

        {/* Input Fields */}
        <Box sx={{ mb: 2 }}>
          {/* Select Game Type (hidden for Starline) */}
          {!isStarline && (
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
              Enter Pana :
            </Typography>
            <TextField
              size="small"
              placeholder="Number"
              value={pana}
              onChange={(e) => handlePanaChange(e.target.value)}
              type="text"
              inputProps={{ maxLength: 3 }}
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
        <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
          <Button
            variant="contained"
            onClick={handleAdd}
            sx={{
              bgcolor: "#2e7d32",
              color: "#fff",
              borderRadius: 2,
              px: 6,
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
            { key: "pana", label: "Pana", minWidth: 50 },
            { key: "points", label: "Points", flex: 1, align: "center" },
            { key: "gameType", label: "Type", minWidth: 50, align: "center" },
            { key: "action", label: "Action", minWidth: 50, align: "right" },
          ]}
          entries={entries}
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

