"use client";

import React from "react";
import { Box, Paper, Typography, Button } from "@mui/material";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createBidAsync } from "@/redux/services/bidsService";
import { toast } from "react-toastify";

export interface GameBottomBarProps {
  marketId?: string;
  gameType?: string;
  leftLabel?: string;
  leftValue?: string | number;
  leftContent?: React.ReactNode;

  // Middle content
  middleLabel?: string;
  middleValue?: string | number;
  middleContent?: React.ReactNode;

  // Right content (button)
  rightButtonText?: string;
  rightButtonOnClick?: () => void;
  rightButtonVariant?: "contained" | "outlined" | "text";
  rightButtonColor?:
    | "primary"
    | "secondary"
    | "error"
    | "warning"
    | "info"
    | "success";
  rightContent?: React.ReactNode;

  // Payload for API submission
  payload?: any;
  onSubmit?: (payload: any) => Promise<void> | void;

  // Styling
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  buttonBackgroundColor?: string;
  buttonHoverColor?: string;
  fontSize?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
  };
  buttonFontSize?: {
    xs?: string;
    sm?: string;
    md?: string;
    lg?: string;
  };
  zIndex?: number;
  padding?: {
    xs?: number;
    sm?: number;
    md?: number;
  };
  stacked?: boolean;
  buttonDisabled?: boolean;
  frameMaxWidth?: number | string;
}

export default function GameBottomBar({
  marketId,
  gameType,
  leftLabel,
  leftValue,
  leftContent,
  middleLabel,
  middleValue,
  middleContent,
  rightButtonText,
  rightButtonOnClick,
  rightButtonVariant = "contained",
  rightButtonColor = "error",
  rightContent,
  payload,
  onSubmit,
  backgroundColor = "#fff",
  borderColor = "#6B2C91",
  textColor = "#6B2C91",
  buttonBackgroundColor = "#c62828",
  buttonHoverColor = "#b71c1c",
  fontSize = {
    xs: "0.8rem",
    sm: "0.85rem",
    md: "0.95rem",
    lg: "1rem",
  },
  buttonFontSize = {
    xs: "0.75rem",
    sm: "0.85rem",
    md: "0.9rem",
    lg: "1rem",
  },
  zIndex = 1000,
  padding = {
    xs: 1.5,
    sm: 1.75,
    md: 2,
  },
  stacked = false,
  buttonDisabled = false,
  frameMaxWidth = 425,
}: GameBottomBarProps) {
  const dispatch = useAppDispatch();
  const bidsState = useAppSelector((state) => state.bids);

  const handleSubmitClick = async () => {
    if (payload) {
      console.log("Payload:", JSON.stringify(payload, null, 2));

      try {
        // Dispatch submitBid thunk with provided payload
        const response = await dispatch(
          createBidAsync({ ...payload, marketId: marketId, gameType: gameType })
        ).unwrap();

        const successMessage = response?.message || "Bid placed successfully";
        toast.success(successMessage);
        // Call optional onSubmit hook for any local side effects (e.g., clear forms)
        if (onSubmit) {
          await onSubmit(payload);
        }
      } catch (error) {
        const errMessage =
          (error as any)?.message ||
          (error as any)?.data?.message ||
          "Failed to place bid";
        toast.error(errMessage);
        console.error("Error submitting payload:", error);
      }
    } else {
      // If no payload, call the original onClick handler
      if (rightButtonOnClick) {
        rightButtonOnClick();
      }
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        right: "auto",
        transform: "translateX(-50%)",
        zIndex: zIndex,
        width: "100%",
        maxWidth: frameMaxWidth,
      }}
    >
      <Paper
        elevation={stacked ? 0 : 1}
        square={stacked}
        sx={{
          bgcolor: backgroundColor,
          borderTop: `2px solid ${borderColor}`,
          borderRadius: stacked ? 0 : undefined,
          px: stacked ? "16px" : { xs: padding.xs || 1, sm: padding.sm || 1.5 },
          pt: stacked ? "10px" : { xs: padding.xs || 1, sm: padding.sm || 1.5 },
          pb: stacked
            ? "calc(10px + env(safe-area-inset-bottom, 0px))"
            : { xs: padding.xs || 1, sm: padding.sm || 1.5 },
          boxShadow: stacked ? "none" : "0 -2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            width: "100%",
            mx: "auto",
            gap: stacked ? "12px" : { xs: 0.5, sm: 1, md: 2 },
            flexWrap: "nowrap",
          }}
        >
          {/* Left Content */}
          {(leftLabel || leftValue !== undefined || leftContent) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flex: { xs: "0 1 auto", sm: "0 1 auto" },
                justifyContent: "flex-start",
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              {leftContent ? (
                leftContent
              ) : stacked ? (
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: textColor, fontWeight: 700, fontSize: "clamp(0.65rem, 2.8vw, 0.75rem)", lineHeight: 1.15 }}>
                    {leftLabel}
                  </Typography>
                  <Typography sx={{ color: textColor, fontWeight: 700, fontSize: "clamp(0.9rem, 4vw, 1.05rem)", lineHeight: 1.2 }}>
                    {leftValue}
                  </Typography>
                </Box>
              ) : (
                <Typography
                  sx={{
                    color: textColor,
                    fontWeight: 600,
                    fontSize: {
                      xs: fontSize.xs || "0.7rem",
                      sm: fontSize.sm || "0.85rem",
                      md: fontSize.md || "0.95rem",
                      lg: fontSize.lg || "1rem",
                    },
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {leftLabel && `${leftLabel}: `}
                  {leftValue !== undefined && leftValue}
                </Typography>
              )}
            </Box>
          )}

          {/* Middle Content */}
          {(middleLabel || middleValue !== undefined || middleContent) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flex: { xs: "0 1 auto", sm: "0 1 auto" },
                justifyContent: "center",
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              {middleContent ? (
                middleContent
              ) : stacked ? (
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ color: textColor, fontWeight: 700, fontSize: "clamp(0.65rem, 2.8vw, 0.75rem)", lineHeight: 1.15 }}>
                    {middleLabel}
                  </Typography>
                  <Typography sx={{ color: textColor, fontWeight: 700, fontSize: "clamp(0.9rem, 4vw, 1.05rem)", lineHeight: 1.2 }}>
                    {middleValue}
                  </Typography>
                </Box>
              ) : (
                <Typography
                  sx={{
                    color: textColor,
                    fontWeight: 600,
                    fontSize: {
                      xs: fontSize.xs || "0.7rem",
                      sm: fontSize.sm || "0.85rem",
                      md: fontSize.md || "0.95rem",
                      lg: fontSize.lg || "1rem",
                    },
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {middleLabel && `${middleLabel}: `}
                  {middleValue !== undefined && middleValue}
                </Typography>
              )}
            </Box>
          )}

          {/* Right Content (Button) */}
          {(rightButtonText || rightContent) && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flex: { xs: "0 1 auto", sm: "0 1 auto" },
                justifyContent: "flex-end",
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              {rightContent ? (
                rightContent
              ) : (
                <Button
                  variant={rightButtonVariant}
                  onClick={handleSubmitClick}
                  disabled={bidsState.loading || buttonDisabled}
                  sx={{
                    bgcolor: buttonDisabled
                      ? "#e4e4e4"
                      : rightButtonVariant === "contained"
                        ? buttonBackgroundColor
                        : "transparent",
                    color: buttonDisabled
                      ? "#b5b5b5"
                      : rightButtonVariant === "contained"
                        ? "#fff"
                        : buttonBackgroundColor,
                    border:
                      rightButtonVariant === "outlined"
                        ? `2px solid ${buttonBackgroundColor}`
                        : "none",
                    borderRadius: 2,
                    px: stacked ? "clamp(12px, 3.4vw, 22px)" : { xs: 2, sm: 3, md: 4 },
                    py: stacked ? "clamp(6px, 1.8vw, 8px)" : { xs: 0.6, sm: 0.75, md: 1 },
                    fontWeight: 600,
                    fontSize: {
                      xs: buttonFontSize.xs || "0.7rem",
                      sm: buttonFontSize.sm || "0.85rem",
                      md: buttonFontSize.md || "0.9rem",
                      lg: buttonFontSize.lg || "1rem",
                    },
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                    minWidth: "auto",
                    "&.Mui-disabled": {
                      bgcolor: "#e4e4e4",
                      color: "#b5b5b5",
                    },
                    "&:hover": {
                      bgcolor:
                        rightButtonVariant === "contained"
                          ? buttonHoverColor
                          : "rgba(0, 0, 0, 0.04)",
                      border:
                        rightButtonVariant === "outlined"
                          ? `2px solid ${buttonHoverColor}`
                          : "none",
                    },
                  }}
                >
                  {bidsState.loading ? "Submitting..." : rightButtonText}
                </Button>
              )}
            </Box>
          )}
        </Box>
      </Paper>
    </Box>
  );
}
