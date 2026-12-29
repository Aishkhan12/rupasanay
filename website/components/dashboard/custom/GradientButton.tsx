"use client";

import React from "react";
import { Button, type ButtonProps } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import { DEFAULT_GRADIENT } from "@/constants/gradients";

type GradientButtonProps = ButtonProps & {
  loading?: boolean;
  loadingText?: React.ReactNode;
  background?: string;
};

export default function GradientButton({
  children,
  loading = false,
  loadingText = "Saving...",
  background = DEFAULT_GRADIENT,
  fullWidth = true,
  variant = "contained",
  sx,
  disabled,
  ...props
}: GradientButtonProps) {
  const baseStyles: SxProps<Theme> = {
    mt: 1,
    height: 52,
    borderRadius: 2.5,
    textTransform: "uppercase",
    fontWeight: 700,
    letterSpacing: 0.6,
    background,
    boxShadow: "0 10px 24px rgba(91, 26, 141, 0.35)",
    "&:hover": {
      background,
      boxShadow: "0 12px 28px rgba(91, 26, 141, 0.4)",
    },
    "&:disabled": {
      opacity: 0.7,
      boxShadow: "none",
    },
  };

  const combinedSx = Array.isArray(sx) ? [baseStyles, ...sx] : [baseStyles, sx];

  return (
    <Button
      {...props}
      variant={variant}
      fullWidth={fullWidth}
      disabled={disabled || loading}
      sx={combinedSx}
    >
      {loading ? loadingText : children}
    </Button>
  );
}

