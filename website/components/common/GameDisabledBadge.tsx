"use client";

import { Box } from "@mui/material";
import { Icon } from "@iconify/react";

export default function GameDisabledBadge({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <Box
      component="span"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.5,
        bgcolor: "#455a64",
        color: "#fff",
        fontWeight: 800,
        fontSize: compact ? "0.62rem" : "0.7rem",
        letterSpacing: 0.5,
        lineHeight: 1,
        px: compact ? 0.85 : 1.1,
        py: compact ? 0.4 : 0.5,
        borderRadius: 1,
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
      }}
    >
      <Icon icon="mdi:lock-outline" width={compact ? 12 : 14} height={compact ? 12 : 14} />
      Game Disabled
    </Box>
  );
}
