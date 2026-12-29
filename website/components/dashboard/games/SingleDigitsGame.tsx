"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Container, Button, Typography } from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";
import { useFirebaseBalance } from "@/hooks/useFirebaseBalance";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createBidAsync, createStarlineBidAsync } from "@/redux/services/bidsService";
import { toastError, toastSuccess } from "@/utils/toast";
import { isTimePassed } from "@/utils/timeUtils";

interface Bid {
  id: string;
  digit: number;
  value: number;
  type: "open" | "close";
}

export default function SingleDigitsGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gameType = searchParams.get('gameType') || undefined;
  const marketId = searchParams.get('marketId') || undefined;
  const marketName = searchParams.get('marketName') || undefined;
  const isStarline = searchParams.get('isStarline') === '1';
  const dispatch = useAppDispatch();
  const { currentMarket } = useAppSelector((state) => state.markets);
  const [bidType, setBidType] = useState<"open" | "close">("open");
  const [digits, setDigits] = useState<Record<number, string>>({
    0: "",
    1: "",
    2: "",
    3: "",
    4: "",
    5: "",
    6: "",
    7: "",
    8: "",
    9: "",
  });
  const [bids, setBids] = useState<Bid[]>([]);
  const [fieldFocused, setFieldFocused] = useState(false);
  const user = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("user_data") || "{}") : {};
  const userId = user._id || user.id;
  const { balance } = useFirebaseBalance({ userId, initialBalance: 0 });

  // Check if open time has passed
  const openTime = currentMarket ? ((currentMarket as any)?.openTime || (currentMarket as any)?.openingTime) : null;
  const isOpenTimePassed = openTime ? isTimePassed(openTime) : false;

  // Force switch to close if open time has passed and user is on open (main market only; starline has no open/close)
  useEffect(() => {
    if (!isStarline && isOpenTimePassed && bidType === "open") {
      setBidType("close");
    }
  }, [isStarline, isOpenTimePassed, bidType]);


  const handleBack = () => {
    router.back();
  };

  const scrollFieldAboveKeyboard = (el: HTMLElement) => {
    window.setTimeout(() => {
      const viewport = window.visualViewport;
      const rect = el.getBoundingClientRect();
      const visibleTop = (viewport?.offsetTop ?? 0) + 8;
      const visibleBottom = (viewport?.offsetTop ?? 0) + (viewport?.height ?? window.innerHeight) - 12;
      if (rect.bottom > visibleBottom) {
        window.scrollBy({ top: rect.bottom - visibleBottom, behavior: "smooth" });
      } else if (rect.top < visibleTop) {
        window.scrollBy({ top: rect.top - visibleTop, behavior: "smooth" });
      }
    }, 280);
  };

  const handleFieldFocus = (event: React.FocusEvent<HTMLInputElement>) => {
    setFieldFocused(true);
    scrollFieldAboveKeyboard(event.currentTarget);
  };

  const handleFieldBlur = () => {
    window.setTimeout(() => {
      const active = document.activeElement;
      if (!(active instanceof HTMLInputElement)) {
        setFieldFocused(false);
      }
    }, 80);
  };

  const handleDigitChange = (digit: number, value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setDigits((prev) => ({
      ...prev,
      [digit]: numericValue,
    }));
  };

  const handleAddBid = () => {
    const updatedBids: Bid[] = [...bids];
    let hasNewBids = false;

    // Each row represents a digit (0-9) with one input field for bid amount
    for (let digit = 0; digit <= 9; digit++) {
      const bidValue = digits[digit];

      // Add bid if value exists and is valid
      if (bidValue && !isNaN(Number(bidValue)) && Number(bidValue) > 0) {
        const value = Number(bidValue);

        // Check if a bid already exists for this digit and bidType
        const existingBidIndex = updatedBids.findIndex(
          (bid) => bid.digit === digit && bid.type === bidType
        );

        if (existingBidIndex !== -1) {
          // Update existing bid by adding the new value
          updatedBids[existingBidIndex] = {
            ...updatedBids[existingBidIndex],
            value: updatedBids[existingBidIndex].value + value,
          };
        } else {
          // Create new bid if it doesn't exist
          updatedBids.push({
            id: `${digit}-${bidType}-${Date.now()}-${Math.random()}`,
            digit: digit,
            value: value,
            type: bidType,
          });
        }
        hasNewBids = true;
      }
    }

    if (hasNewBids) {
      setBids(updatedBids);
      // Clear inputs after adding
      setDigits({
        0: "",
        1: "",
        2: "",
        3: "",
        4: "",
        5: "",
        6: "",
        7: "",
        8: "",
        9: "",
      });
    } else {
      toastError("Please enter at least one valid bid amount");
    }
  };

  const handleRemoveBid = (bidId: string) => {
    setBids((prev) => prev.filter((bid) => bid.id !== bidId));
  };

  const bidsForCurrentType = useMemo(
    () => bids.filter((bid) => bid.type === bidType),
    [bids, bidType]
  );

  const totalPoints = bidsForCurrentType.reduce((sum, bid) => sum + bid.value, 0);
  const totalBid = bidsForCurrentType.length;

  const createPayload = useCallback(() => {
    const digitMap: Record<string, number> = {};
    bidsForCurrentType.forEach((bid) => {
      const digitKey = String(bid.digit);
      if (digitMap[digitKey]) {
        digitMap[digitKey] += bid.value;
      } else {
        digitMap[digitKey] = bid.value;
      }
    });

    const bidTable = Object.keys(digitMap)
      .map((digitKey) => ({
        digit: digitKey,
        bid: digitMap[digitKey],
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit));

    const payload = {
      marketId: marketId || "",
      gameType: gameType || "",
      type: isStarline ? "open" : bidType,
      bidTable: bidTable,
      totalBid: bidTable.length,
      totalPoints: totalPoints,
    };

    return payload;
  }, [bidsForCurrentType, bidType, marketId, gameType, totalPoints, isStarline]);

  const handleSubmit = useCallback(
    async (payload: any) => {
      if (bidsForCurrentType.length === 0) {
        toastError("Please add at least one bid");
        return;
      }

      if (totalBid > balance) {
        toastError("Insufficient balance!");
        return;
      }

      try {
        if (!payload) return;
        const action = isStarline ? createStarlineBidAsync(payload) : createBidAsync(payload);
        const response = await dispatch(action).unwrap();
        toastSuccess(response?.message || "Bid submitted successfully");

        // Clear bids after submission
        setBids([]);
      } catch (error) {
        const message =
          (error as any)?.message || "Failed to submit bid. Please try again.";
        toastError(message);
      }
    },
    [bidsForCurrentType, totalBid, balance, dispatch, isStarline]
  );

  const payload = useMemo(() => {
    if (bids.length === 0) return null;
    return createPayload();
  }, [bids, createPayload]);

  const digitOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  const frameMaxWidth = 425;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#fff",
        maxWidth: frameMaxWidth,
        mx: "auto",
        width: "100%",
        position: "relative",
        overflowX: "clip",
        pb: fieldFocused ? 2 : "calc(72px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: "58%",
          aspectRatio: "1",
          borderRadius: "50%",
          bgcolor: "rgba(107, 44, 145, 0.06)",
          left: "-18%",
          bottom: 80,
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: "48%",
          aspectRatio: "1",
          borderRadius: "50%",
          bgcolor: "rgba(107, 44, 145, 0.05)",
          right: "-16%",
          top: "42%",
          pointerEvents: "none",
        }}
      />

      <GameAppBar
        title="Single Digits"
        onBack={handleBack}
        showDate={true}
        showTimeLeft={true}
        showBalance={true}
        showLogo={true}
        logoText="Rupa999"
        bidType={bidType}
        layout="sticky"
        frameMaxWidth={frameMaxWidth}
      />

      <Container
        maxWidth={false}
        disableGutters
        sx={{
          position: "relative",
          zIndex: 1,
          px: "clamp(12px, 4vw, 18px)",
          pt: "clamp(10px, 3vw, 16px)",
          pb: "clamp(12px, 4vw, 20px)",
        }}
      >
        {!isStarline && (
          <Box
            sx={{
              display: "flex",
              bgcolor: "#f3e9fb",
              borderRadius: "999px",
              p: "clamp(3px, 1vw, 4px)",
              width: "min(72%, 280px)",
              maxWidth: "100%",
              mx: "auto",
              mb: "clamp(12px, 4vw, 18px)",
            }}
          >
            {(["open", "close"] as const).map((type) => {
              const selected = bidType === type;
              const disabled = type === "open" && isOpenTimePassed;
              return (
                <Box
                  key={type}
                  onClick={() => {
                    if (!disabled) setBidType(type);
                  }}
                  sx={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "clamp(4px, 1.5vw, 8px)",
                    py: "clamp(6px, 1.8vw, 8px)",
                    minWidth: 0,
                    borderRadius: "999px",
                    bgcolor: selected ? "#6B2C91" : "transparent",
                    cursor: disabled ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.5 : 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      border: selected ? "2px solid #fff" : "1.5px solid #cbb6e2",
                      bgcolor: selected ? "#fff" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {selected && (
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          bgcolor: "#1a1a1a",
                        }}
                      />
                    )}
                  </Box>
                  <Typography
                    sx={{
                      color: selected ? "#fff" : "#6B2C91",
                      fontWeight: 600,
                      fontSize: "clamp(0.8rem, 3.6vw, 0.98rem)",
                      lineHeight: 1,
                    }}
                  >
                    {type === "open" && isOpenTimePassed ? "Open (Closed)" : type === "open" ? "Open" : "Close"}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "clamp(6px, 2vw, 8px)",
            mb: "clamp(10px, 3vw, 14px)",
          }}
        >
          {digitOrder.map((digit) => (
            <Box
              key={digit}
              sx={{
                display: "flex",
                alignItems: "stretch",
                minWidth: 0,
                height: "clamp(28px, 8vw, 32px)",
                scrollMarginTop: "12px",
                scrollMarginBottom: "40vh",
                border: "1.5px solid #6B2C91",
                borderRadius: "999px",
                overflow: "hidden",
                bgcolor: "#fff",
              }}
            >
              <Box
                sx={{
                  width: "clamp(30px, 22%, 40px)",
                  bgcolor: "#6B2C91",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: "clamp(0.78rem, 3.4vw, 0.9rem)",
                  flexShrink: 0,
                }}
              >
                {digit}
              </Box>
              <Box
                component="input"
                value={digits[digit]}
                placeholder="0"
                inputMode="numeric"
                onFocus={handleFieldFocus}
                onBlur={handleFieldBlur}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleDigitChange(digit, e.target.value)
                }
                sx={{
                  border: "none",
                  outline: "none",
                  flex: 1,
                  minWidth: 0,
                  width: "100%",
                  height: "100%",
                  px: "clamp(8px, 2.4vw, 12px)",
                  fontSize: "clamp(0.78rem, 3.4vw, 0.9rem)",
                  fontWeight: 500,
                  color: "#666",
                  bgcolor: "transparent",
                  "&::placeholder": {
                    color: "#b5b5b5",
                    opacity: 1,
                  },
                }}
              />
            </Box>
          ))}
        </Box>

        <Box sx={{ display: "flex", justifyContent: "center", mb: "clamp(8px, 2.5vw, 12px)" }}>
          <Button
            variant="contained"
            onClick={handleAddBid}
            sx={{
              bgcolor: "#1f9d45",
              color: "#fff",
              borderRadius: "8px",
              px: "28px",
              py: 0,
              minHeight: "clamp(28px, 8vw, 32px)",
              height: "clamp(28px, 8vw, 32px)",
              minWidth: "clamp(96px, 28vw, 120px)",
              fontWeight: 700,
              fontSize: "clamp(0.75rem, 3.2vw, 0.85rem)",
              letterSpacing: 0.4,
              lineHeight: 1,
              boxShadow: "none",
              "&:hover": {
                bgcolor: "#188a3c",
                boxShadow: "none",
              },
            }}
          >
            ADD
          </Button>
        </Box>

        <BidListTable
          columns={[
            { key: "digit", label: "Digit", align: "center" },
            { key: "value", label: "Points", align: "center" },
            { key: "type", label: "Type", align: "center" },
            { key: "action", label: "Action", align: "center" },
          ]}
          entries={bids}
          onDelete={handleRemoveBid}
          primaryColor="#6B2C91"
          stretch
        />
      </Container>

      <GameBottomBar
        marketId={marketId}
        gameType={gameType}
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
        stacked
        buttonDisabled={totalBid === 0}
        frameMaxWidth={frameMaxWidth}
      />

    </Box>
  );
}
