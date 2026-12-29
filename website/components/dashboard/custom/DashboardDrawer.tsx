"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Drawer,
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  IconButton,
  Stack,
} from "@mui/material";
import { Icon } from "@iconify/react";
import Image from "next/image";
import Rupa999Logo from "@/assets/logo/drawerlogo.png";
import { clearAuth } from "@/utils/auth";
import { useAppDispatch } from "@/redux/hooks";
import { logout } from "@/redux/slices/authSlice";
import { DEFAULT_GRADIENT } from "@/constants/gradients";
import firebaseAmount from "@/utils/firebaseAmount";

interface DashboardDrawerProps {
  open: boolean;
  onClose: () => void;
  onMenuClick?: (menuItem: string) => void;
}

const menuItems = [
  { id: "home", label: "Home", icon: "mdi:home", path: "/game-dashboard" },
  {
    id: "profile",
    label: "My Profile",
    icon: "mdi:account",
    path: "/game-dashboard/user/profile",
  },
  {
    id: "notice",
    label: "Notice Board",
    icon: "mdi:clipboard-text",
    path: "/notifications",
  },
  {
    id: "timetable",
    label: "Time Table",
    icon: "mdi:calendar",
    path: "/game-dashboard/time-table",
  },
  {
    id: "passbook",
    label: "Passbook",
    icon: "mdi:wallet",
    path: "/game-dashboard/passbook",
  },
  { id: "bank", label: "Bank Details", icon: "mdi:bank", path: "/bank-detail" },
  {
    id: "how-to-play",
    label: "How to Play",
    icon: "mdi:play",
    path: "/game-dashboard/how-to-play",
  },
  {
    id: "chart",
    label: "Chart",
    icon: "mdi:chart-bar",
    path: "/chart",
  },
  {
    id: "bid-history",
    label: "Bid History",
    icon: "mdi:gavel",
    path: "/game-dashboard/my-bids",
  },
  {
    id: "game-rate",
    label: "Game Rates",
    icon: "mdi:percent",
    path: "/game-rate",
  },
  {
    id: "share",
    label: "Share your friend",
    icon: "mdi:share-variant",
    path: "/share-with-friends",
  },
  {
    id: "contact",
    label: "Contact Us",
    icon: "mdi:phone",
    path: "/contact-us",
  },
  {
    id: "change-password",
    label: "Change Password",
    icon: "mdi:lock",
    path: "/change-password",
  },
  { id: "logout", label: "Logout", icon: "mdi:logout", path: "/" },
];

export default function DashboardDrawer({
  open,
  onClose,
  onMenuClick,
}: DashboardDrawerProps) {
  const router = useRouter();
  const user = JSON.parse(localStorage.getItem("user_data") || "{}");
  const userName = user.name;
  const phoneNumber = user.number;
  const userId = user._id || user.id;
  const [balance, setBalance] = useState<number>(user.balance || 0);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const dispatch = useAppDispatch();

  // Fetch balance from Firebase
  const fetchBalance = useCallback(async () => {
    if (!userId) {
      setBalance(0);
      return;
    }

    try {
      const userBalance = await firebaseAmount.getBalance(userId);
      setBalance(userBalance);
    } catch (error) {
      console.error("Error fetching balance:", error);
      setBalance(0);
    }
  }, [userId]);

  // Set up real-time balance listener
  useEffect(() => {
    if (!userId) {
      setBalance(0);
      return;
    }

    // Fetch initial balance
    fetchBalance();

    // Subscribe to real-time balance updates
    const unsubscribe = firebaseAmount.subscribeToBalance(userId, (newBalance) => {
      setBalance(newBalance);
    });

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userId, fetchBalance]);

  useEffect(() => {
    // Find the mobile layout container
    const mobileLayout = document.querySelector(
      "[data-mobile-layout]"
    ) as HTMLElement;
    if (mobileLayout) {
      setContainer(mobileLayout);
    }
  }, []);

  const handleMenuClick = (menuId: string) => {
    if (menuId === "logout") {
      clearAuth();
      dispatch(logout());
      router.push("/");
      onClose();
      return;
    }

    // Find the menu item
    const menuItem = menuItems.find((item) => item.id === menuId);

    if (menuItem) {
      // If menu item has a path and it's not null, navigate to it
      if (menuItem.path) {
        router.push(menuItem.path);
      } else {
        // For items without paths (like logout), use custom handler if provided
        if (onMenuClick) {
          onMenuClick(menuId);
        }
      }
    } else {
      // Fallback to custom handler if menu item not found
      if (onMenuClick) {
        onMenuClick(menuId);
      }
    }
    onClose();
  };

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      transitionDuration={300}
      ModalProps={{
        container: container || undefined,
        keepMounted: false,
        BackdropProps: {
          sx: {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      }}
      PaperProps={{
        sx: {
          width: 280,
          maxWidth: "70%",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
          borderRadius: "0 16px 16px 0",
        },
      }}
      sx={{
        "& .MuiDrawer-paper": {
          transition:
            "transform 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms !important",
          willChange: "transform",
        },
        "& .MuiBackdrop-root": {
          transition:
            "opacity 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms !important",
          willChange: "opacity",
        },
      }}
      variant="temporary"
    >
      {/* Header Section with Dark Purple Background */}
      <Box
        sx={{
          background: DEFAULT_GRADIENT,
          color: "#fff",
          p: 1,
          position: "relative",
        }}
      >
        {/* User Info Section */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            my: 1,
            gap: 1,
          }}
        >
          {/* Center: Logo and Brand Name */}
          <Image
            src={Rupa999Logo}
            alt="logo"
            width={60}
            height={60}
            style={{ objectFit: "contain" }}
          />

          <Stack
            direction="row"
            alignItems="start"
            justifyContent="space-between"
            width="100%"
          >
            <Stack direction="column">
              {/* User Name */}
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 600,
                  fontSize: "1.2rem",
                  mb: 0.5,
                }}
              >
                {userName}
              </Typography>

              {/* Phone Number */}
              <Typography
                variant="body2"
                sx={{
                  fontSize: "0.875rem",
                  opacity: 0.9,
                }}
              >
                {phoneNumber}
              </Typography>
            </Stack>
            <Stack direction="row" alignItems="center" mt={0.5} gap={0.75}>
              <Icon icon="mdi:wallet" width={16} height={16} />
              <Typography
                variant="caption"
                sx={{
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  opacity: 0.95,
                  // color: "#fff",
                }}
              >
                ₹ {balance.toFixed(2)}
              </Typography>
            </Stack>
          </Stack>
        </Box>
      </Box>

      {/* Menu Items List with White Background */}
      <Box
        sx={{
          flex: 1,
          bgcolor: "#fff",
          overflow: "auto",
        }}
      >
        <List sx={{ py: 0 }}>
          {menuItems.map((item, index) => {
            return (
              <React.Fragment key={item.id}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleMenuClick(item.id)}
                    sx={{
                      px: 2,
                      "&:hover": {
                        bgcolor: "#f5f5f5",
                      },
                      transition: "background-color 0.2s ease-in-out",
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 40,
                        color: "#6B2C91",
                      }}
                    >
                      <Icon icon={item.icon} width={24} height={24} />
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: "0.95rem",
                        fontWeight: 500,
                        color: "#000",
                      }}
                    />
                  </ListItemButton>
                </ListItem>
                {index < menuItems.length - 1 && (
                  <Divider
                    sx={{
                      mx: 2,
                      borderColor: "#e0e0e0",
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </List>
      </Box>
    </Drawer>
  );
}
