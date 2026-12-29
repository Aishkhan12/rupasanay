 "use client";

import React, { useState } from "react";
import { IconButton, type SxProps, type Theme } from "@mui/material";
import { Icon } from "@iconify/react";
import DashboardDrawer from "./DashboardDrawer";

interface SideDrawerOpenCloseProps {
  onMenuClick?: (menuItem: string) => void;
  iconButtonSx?: SxProps<Theme>;
}

export default function SideDrawerOpenClose({
  onMenuClick,
  iconButtonSx,
}: SideDrawerOpenCloseProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleDrawerOpen = () => setDrawerOpen(true);
  const handleDrawerClose = () => setDrawerOpen(false);

  return (
    <>
      <IconButton
        edge="start"
        color="inherit"
        aria-label="menu"
        onClick={handleDrawerOpen}
        sx={{
          ml: 0.2,
          transition: "transform 0.2s ease-in-out",
          padding: { xs: 0.5, sm: 1 },
          "&:hover": {
            transform: "scale(1.1)",
          },
          ...iconButtonSx,
        }}
      >
        <Icon icon="mdi:menu" width={20} height={20} />
      </IconButton>

      <DashboardDrawer
        open={drawerOpen}
        onClose={handleDrawerClose}
        onMenuClick={onMenuClick}
      />
    </>
  );
}

