"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Box, AppBar, Toolbar, Button, IconButton, Badge } from "@mui/material";
import Image from "next/image";
import Rupa999Logo from "@/assets/logo/appbarlogo.png";
import { Icon } from "@iconify/react";
import SideDrawerOpenClose from "./SideDrawerOpenClose";
import firebaseNotification from "@/utils/firebaseNotification";
import { useFirebaseBalance } from "@/hooks/useFirebaseBalance";

interface DashboardAppBarProps {
  balance?: number;
  onMenuClick?: (menuItem: string) => void;
}

export default function DashboardAppBar({
  balance: propBalance,
  onMenuClick,
}: DashboardAppBarProps) {
  const router = useRouter();
  const [notificationCount, setNotificationCount] = useState<number>(0);
  
  // Get user ID from localStorage for notifications
  const user =
    typeof window !== "undefined"
      ? JSON.parse(localStorage.getItem("user_data") || "{}")
      : {};
  const userId = user._id || user.id;

  // Use reusable Firebase balance hook (automatically gets userId if not provided)
  const { balance } = useFirebaseBalance({
    propBalance,
    autoGetUserId: true,
  });

  // Fetch notification count
  const fetchNotificationCount = useCallback(async () => {
    if (!userId) {
      setNotificationCount(0);
      return;
    }

    try {
      const count = await firebaseNotification.getNotificationCount(
        userId,
        true
      ); // unreadOnly = true
      setNotificationCount(count);
    } catch (error) {
      console.error("Error fetching notification count:", error);
      setNotificationCount(0);
    }
  }, [userId]);

  // Set up real-time notification count listener
  useEffect(() => {
    if (!userId) {
      setNotificationCount(0);
      return;
    }

    // Fetch initial notification count
    fetchNotificationCount();

    // Subscribe to real-time notification updates
    const unsubscribe = firebaseNotification.subscribeToNotifications(
      userId,
      (notifications) => {
        // Count unread notifications
        const unreadCount = notifications.filter((n) => !n.isRead).length;
        setNotificationCount(unreadCount);
      },
      {
        isActive: true,
        limit: 100,
        orderBy: "createdAt",
        orderDirection: "desc",
      }
    );

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userId, fetchNotificationCount]);

  return (
    <>
      <Box
        sx={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1100,
          maxWidth: 425,
          mx: "auto",
          width: "100%",
        }}
      >
        <AppBar
          position="static"
          sx={{
            bgcolor: "#fff",
            color: "#000",
            boxShadow: "none",
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Toolbar
            sx={{
              justifyContent: "space-between",
              px: { xs: 1.5, sm: 2 },
              py: { xs: 0.5, sm: 1 },
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1 },
              }}
            >
              {/* Left: Hamburger Menu */}
              <SideDrawerOpenClose onMenuClick={onMenuClick} />

              {/* Center: Logo and Brand Name */}
              <Image
                src={Rupa999Logo}
                alt="logo"
                width={50}
                height={50}
                style={{ objectFit: "contain" }}
              />
            </Box>

            {/* Right: Balance and Notifications */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1 },
              }}
            >
              <Button
                variant="contained"
                startIcon={<Icon icon="mdi:wallet" width={18} height={18} />}
                sx={{
                  bgcolor: "#6B2C91",
                  color: "#fff",
                  borderRadius: 2,
                  px: { xs: 1, sm: 1.5 },
                  py: { xs: 0.4, sm: 0.5 },
                  fontSize: { xs: "0.75rem", sm: "0.85rem" },
                  textTransform: "none",
                  minWidth: "auto",
                  "&:hover": {
                    bgcolor: "#5a2377",
                  },
                }}
              >
                ₹ {balance.toFixed(2)}
              </Button>

              <IconButton
                color="inherit"
                sx={{ padding: { xs: 0.5, sm: 1 } }}
                onClick={() => router.push("/notifications")}
              >
                <Badge
                  badgeContent={notificationCount > 0 ? notificationCount : 0}
                  color="error"
                  max={99}
                  sx={{
                    "& .MuiBadge-badge": {
                      fontSize: "0.7rem",
                      minWidth: "18px",
                      height: "18px",
                      padding: "0 4px",
                    },
                  }}
                >
                  <Icon icon="mdi:bell" width={20} height={20} />
                </Badge>
              </IconButton>
              
            </Box>
          </Toolbar>
        </AppBar>
      </Box>
    </>
  );
}
