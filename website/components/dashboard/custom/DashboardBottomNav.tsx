"use client";

import React, { useState } from "react";
import {
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from "@mui/material";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";

interface DashboardBottomNavProps {
  value?: number;
  onChange?: (event: React.SyntheticEvent, newValue: number) => void;
  /** Runs instead of navigating when HOME is tapped (e.g. refresh on the dashboard) */
  onHomePress?: () => void;
}

export default function DashboardBottomNav({
  value: controlledValue,
  onChange: controlledOnChange,
  onHomePress,
}: DashboardBottomNavProps) {
  const router = useRouter();
  const [internalValue, setInternalValue] = useState(2); // Home is selected by default

  // Use controlled value if provided, otherwise use internal state
  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    if (controlledOnChange) {
      controlledOnChange(event, newValue);
    } else {
      setInternalValue(newValue);
    }

    // Route map aligned to tab order
    const routes = [
      "/game-dashboard/my-bids",
      "/game-dashboard/passbook",
      "/game-dashboard",
      "/funds",
      "/support",
    ];
    const target = routes[newValue];
    if (newValue === 2 && onHomePress) return;
    if (target) {
      router.push(target);
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9000,
        maxWidth: 425,
        mx: "auto",
        width: "100%",
      }}
    >
      <Paper
        sx={{
          bgcolor: "#6B2C91",
        }}
        elevation={3}
      >
        <BottomNavigation
          value={value}
          onChange={handleChange}
          showLabels
          sx={{
            bgcolor: "#6B2C91",
            "& .MuiBottomNavigationAction-root": {
              color: "rgba(255, 255, 255, 0.7)",
              "&.Mui-selected": {
                color: "#fff",
              },
            },
          }}
        >
          <BottomNavigationAction
            label="MY BID"
            icon={<Icon icon="mdi:wrench" width={24} height={24} />}
            sx={{
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                fontWeight: 600,
              },
            }}
          />
          <BottomNavigationAction
            label="PASSBOOK"
            icon={<Icon icon="mdi:credit-card" width={24} height={24} />}
            sx={{
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                fontWeight: 600,
              },
            }}
          />
          <BottomNavigationAction
            label="HOME"
            onClick={() => {
              if (onHomePress) {
                onHomePress();
              } else {
                router.push("/game-dashboard");
              }
            }}
            icon={<Icon icon="mdi:home" width={24} height={24} />}
            sx={{
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                fontWeight: 600,
              },
            }}
          />
          <BottomNavigationAction
            label="FUNDS"
            onClick={() => {
              router.push("/funds");
            }}
            icon={<Icon icon="mdi:bank" width={24} height={24} />}
            sx={{
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                fontWeight: 600,
              },
            }}
          />
          <BottomNavigationAction
            label="SUPPORT"
            onClick={() => {
              router.push("/support");
            }}
            icon={<Icon icon="mdi:whatsapp" width={24} height={24} />}
            sx={{
              "& .MuiBottomNavigationAction-label": {
                fontSize: "0.7rem",
                fontWeight: 600,
              },
            }}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

