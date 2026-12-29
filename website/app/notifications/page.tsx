"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
} from "@mui/material";
import { Icon } from "@iconify/react";
import dayjs from "dayjs";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppSelector } from "@/redux/hooks";
import firebaseNotification from "@/utils/firebaseNotification";

const PRIMARY = "#5B1A8D";
const PRIMARY_LIGHT = "#7091F5";

interface Notification {
  id?: string;
  _id?: string;
  title?: string;
  description?: string;
  body?: string;
  isRead?: boolean;
  isActive?: boolean;
  createdAt?: any;
  readAt?: any;
  [key: string]: any;
}

export default function NotificationsPage() {
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const userId = user?._id || user?.id;

  // Fetch notifications from Firebase
  const fetchNotifications = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      setRefreshing(false);
      setError("Please login to view notifications");
      return;
    }

    try {
      setError(null);
      // Try to delete old notifications (older than 2 days) - runs in background
      firebaseNotification.deleteOldNotifications(userId, 2).catch((err) => {
        // Silently fail - notifications will be filtered out anyway
        console.log("Could not delete old notifications:", err.message);
      });

      // Fetch all active notifications for the logged-in user
      const data = await firebaseNotification.getAllNotifications(userId, {
        isActive: true,
        limit: 100,
        orderBy: "createdAt",
        orderDirection: "desc",
      });
      setNotifications(data || []);
    } catch (err: any) {
      console.error("Error fetching notifications:", err);
      setError(err.message || "Failed to load notifications");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Set up real-time listener for notifications
  useEffect(() => {
    if (!userId) {
      return;
    }

    const unsubscribe = firebaseNotification.subscribeToNotifications(
      userId,
      (updatedNotifications) => {
        setNotifications(updatedNotifications || []);
        setLoading(false);
      },
      {
        isActive: true,
        limit: 100,
        orderBy: "createdAt",
        orderDirection: "desc",
      }
    );

    // Cleanup listener on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userId]);

  // Handle pull to refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications();
  }, [fetchNotifications]);

  // Format date for display
  const formatDate = (timestamp: any): string => {
    if (!timestamp) return "";

    // Handle Firestore timestamp
    let date: Date;
    if (timestamp.toDate) {
      date = timestamp.toDate();
    } else if (timestamp.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else {
      date = new Date(timestamp);
    }

    return dayjs(date).format("DD MMM YYYY, hh:mm A");
  };

  // Handle notification click - mark as read
  const handleNotificationPress = async (notification: Notification) => {
    if (!userId) {
      return;
    }

    console.log("notification", notification);
    // Get notification ID (can be either 'id' or '_id')
    const notificationId = notification.id || notification._id;
    if (!notificationId) {
      return;
    }

    // Only mark as read if it's not already read
    if (!notification.isRead) {
      try {
        await firebaseNotification.markAsRead(userId, notificationId);
        // Update local state to reflect the change immediately
        setNotifications((prevNotifications) =>
          prevNotifications.map((n) => {
            const nId = n.id || n._id;
            return nId === notificationId ? { ...n, isRead: true } : n;
          })
        );
      } catch (err) {
        console.error("Error marking notification as read:", err);
      }
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background decorative circles */}
      <Box
        sx={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          bgcolor: PRIMARY_LIGHT,
          opacity: 0.1,
          bottom: 100,
          left: -100,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          bgcolor: PRIMARY_LIGHT,
          opacity: 0.1,
          bottom: -90,
          right: -90,
        }}
      />

      {/* App Bar */}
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
        <GameAppBar
          title="NOTIFICATIONS"
          onBack={() => router.back()}
        />
      </Box>

      {/* Main Content */}
      <Container
        maxWidth={false}
        sx={{
          maxWidth: 425,
          mx: "auto",
          pt: 12,
          pb: 2,
          px: 2,
        }}
      >
        {loading ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              py: 5,
            }}
          >
            <CircularProgress size={40} sx={{ color: PRIMARY }} />
            <Typography
              sx={{
                mt: 2,
                color: PRIMARY,
                fontSize: 14,
              }}
            >
              Loading notifications...
            </Typography>
          </Box>
        ) : error ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              py: 5,
            }}
          >
            <Typography
              sx={{
                color: "#DC3545",
                fontSize: 14,
                textAlign: "center",
              }}
            >
              {error}
            </Typography>
          </Box>
        ) : notifications.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              py: 5,
            }}
          >
            <Typography
              sx={{
                color: "#666666",
                fontSize: 14,
              }}
            >
              No notifications available
            </Typography>
          </Box>
        ) : (
          <Box>
            {notifications.map((notification, index) => {
              const notificationId = notification._id || notification.id || index;
              return (
                <Card
                  key={notificationId}
                  onClick={() => handleNotificationPress(notification)}
                  sx={{
                    mb: 1.5,
                    borderRadius: 2,
                    boxShadow: "0px 2px 4px rgba(0,0,0,0.1)",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    "&:hover": {
                      boxShadow: "0px 4px 8px rgba(0,0,0,0.15)",
                      transform: "translateY(-2px)",
                    },
                    "&:active": {
                      opacity: 0.7,
                    },
                  }}
                >
                  <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.5,
                      }}
                    >
                      {notification.createdAt && (
                        <Typography
                          sx={{
                            fontSize: 11,
                            color: "#666666",
                            flex: 1,
                          }}
                        >
                          {formatDate(notification.createdAt)}
                        </Typography>
                      )}
                      {!notification.isRead && (
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            bgcolor: "#28A745",
                            ml: 1,
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      sx={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#4B0082",
                        mb: 0.75,
                      }}
                    >
                      {notification.title || "Notification"}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: 14,
                        lineHeight: 1.5,
                        color: "#000000",
                      }}
                    >
                      {notification.description ||
                        notification.body ||
                        "No description available"}
                    </Typography>
                  </CardContent>
                </Card>
              );
            })}
          </Box>
        )}
      </Container>
    </Box>
  );
}
