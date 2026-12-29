"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Container,
  Typography,
  Paper,
  CircularProgress,
} from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchMarketsList } from "@/redux/slices/marketsSlice";
import dayjs from "dayjs";

const PRIMARY = "#5B1A8D";
const formatISTTime = (time?: string) =>
  // time ? dayjs(time).subtract(5, "hour").subtract(30, "minute").format("hh:mm A") : "—";
  time ? dayjs(time).format("hh:mm A") : "—";

interface TimeTableEntry {
  id: string;
  gameName: string;
  openTime: string;
  closeTime: string;
}

// Sample data - replace with actual API data
const timeTableData: TimeTableEntry[] = [
  { id: "1", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "2", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "3", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "4", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "5", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "6", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "7", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "8", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "9", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
  { id: "10", gameName: "MADHUR DAY", openTime: "01:25 PM", closeTime: "01:25 AM" },
];

export default function Timetable() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { marketsList, loading } = useAppSelector((state) => state.markets);
  const handleBack = () => router.back();

  useEffect(() => {
    dispatch(fetchMarketsList());
  }, [dispatch]);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        justifyContent: "center",
        position: "relative",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#fff",
          pt: { xs: 7, sm: 8 },
          pb: { xs: 4, sm: 5 },
          maxWidth: 425,
          width: "100%",
          mx: "auto",
          position: "relative",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="TIME TABLE"
          onBack={handleBack}
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo={true}
          logoText="Rupa999"
          backgroundColor={PRIMARY}
        />

        {/* Main Content Area */}
        <Container
          maxWidth={false}
          sx={{
            px: 2,
            py: 3,
            position: "relative",
            height: "calc(100vh - 112px)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Table Header - Fixed */}
          <Box
            sx={{
              bgcolor: PRIMARY,
              borderRadius: 2,
              px: 2,
              py: 1.5,
              mb: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              color: "#fff",
              fontSize: "0.85rem",
              fontWeight: 600,
              position: "sticky",
              top: 0,
              zIndex: 10,
            }}
          >
            <Box sx={{ flex: 1, textAlign: "left" }}>Game Name</Box>
            <Box sx={{ flex: 1, textAlign: "center" }}>Open Time</Box>
            <Box sx={{ flex: 1, textAlign: "right" }}>Close Time</Box>
          </Box>

          {/* Entries List - Scrollable */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              // gap: 1.5,
              overflowY: "auto",
              height: "100vh",
              flex: 1,
              // Hide scrollbar for Chrome, Safari and Opera
              "&::-webkit-scrollbar": {
                display: "none",
              },
              // Hide scrollbar for IE, Edge and Firefox
              msOverflowStyle: "none",
              scrollbarWidth: "none",
            }}
            >
              {loading ? (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flex: 1,
                    py: 4,
                  }}
                >
                  <CircularProgress size={32} />
                </Box>
              ) : (
                marketsList.map((entry) => (
                  <Paper
                    key={entry.id}
                    elevation={2}
                    sx={{
                      borderRadius: 0,
                      p: 2,
                      bgcolor: "#fff",
                      // boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      // flexShrink: 0,
                    }}
                  >
                    {/* Game Name */}
                    <Typography
                      sx={{
                        flex: 1,
                        fontSize: "0.9rem",
                        fontWeight: 700,
                        color: PRIMARY,
                        textAlign: "left",
                        textTransform: "uppercase",
                      }}
                    >
                      {entry.name}
                    </Typography>

                    {/* Open Time */}
                    <Typography
                      sx={{
                        flex: 1,
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        color: PRIMARY,
                        textAlign: "center",
                      }}
                    >
                      {formatISTTime(entry.startTime)}
                    </Typography>

                    {/* Close Time */}
                    <Typography
                      sx={{
                        flex: 1,
                        fontSize: "0.9rem",
                        fontWeight: 500,
                        color: PRIMARY,
                        textAlign: "right",
                      }}
                    >
                      {formatISTTime(entry.closeTime)}
                    </Typography>
                  </Paper>
                ))
              )}
          </Box>
        </Container>
      </Box>
    </Box>
  );
}

