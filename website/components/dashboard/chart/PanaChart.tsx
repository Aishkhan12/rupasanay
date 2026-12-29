'use client'
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchMarketResultsByMarketAndGameType } from "@/redux/slices/marketResultsSlice";
import type { MarketResult } from "@/redux/services/marketResultsService";

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Helper function to get day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
// We convert to Monday=0, Tuesday=1, ..., Sunday=6
const getDayOfWeek = (dateString: string) => {
  const date = new Date(dateString);
  const day = date.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  return day === 0 ? 6 : day - 1; // Convert to Monday=0, Tuesday=1, ..., Sunday=6
};

type DayCell = {
  top: number | string;
  middle: number | string;
  bottom: number | string;
  isRed: boolean;
};

type WeekRow = {
  id: number;
  dateStart: string;
  dateEnd: string;
  days: DayCell[];
};

// Helper function to transform day data
const transformDayData = (dayData?: MarketResult | null): DayCell => {
  if (!dayData) {
    // Missing day - return placeholder
    return { top: "***", middle: "**", bottom: "***", isRed: false };
  }

  const openPana = dayData.openPana;
  const closePana = dayData.closePana;
  const openDigit = dayData.openDigit;
  const closeDigit = dayData.closeDigit;

  // Top: openPana (3-digit number, or '***' if null/undefined)
  const top =
    openPana !== null && openPana !== undefined ? Number(openPana) : "***";

  // Middle: openDigit (main number, or '**' if null/undefined)
  const middleOne =
    openDigit !== null && openDigit !== undefined ? Number(openDigit) : "**";

  const middleTwo =
    closeDigit !== null && closeDigit !== undefined ? Number(closeDigit) : "**";

  // Combine middleOne and middleTwo to form the middle value
  let middle: string | number;
  if (middleOne === "**" && middleTwo === "**") {
    middle = "**";
  } else if (middleOne === "**") {
    middle = middleTwo;
  } else if (middleTwo === "**") {
    middle = middleOne;
  } else {
    middle = `${middleOne}${middleTwo}`;
  }

  const bottom =
    closePana !== null && closePana !== undefined ? Number(closePana) : "***";

  const middleNum = typeof middle === "string" ? middle : middle;
  const specialNumbers = ["00", "11", "22", "33", "55", "66", "77", "88", "99"];
  const isRed = typeof middleNum === "string" && specialNumbers.includes(middleNum);

  return {
    top,
    middle,
    bottom,
    isRed,
  };
};

// Helper function to transform API data to table format
const transformDataToTableFormat = (apiData: MarketResult[]): WeekRow[] => {
  if (!apiData || apiData.length === 0) return [];

  // API already returns data sorted by date ascending, but ensure it's sorted correctly
  const sortedData = [...apiData].sort(
    (a, b) => new Date(a.resultDate || a.date || "").getTime() - new Date(b.resultDate || b.date || "").getTime()
  );

  // Create a map of date to data
  const dateToDataMap = new Map<string, MarketResult>();
  sortedData.forEach((item) => {
    const dateKey = (item.resultDate || item.date || "").split("T")[0];
    if (dateKey) {
      dateToDataMap.set(dateKey, item);
    }
  });

  // Find the date range
  const firstDateStr = sortedData[0]?.resultDate || sortedData[0]?.date;
  const lastDateStr = sortedData[sortedData.length - 1]?.resultDate || sortedData[sortedData.length - 1]?.date;

  if (!firstDateStr || !lastDateStr) return [];

  const firstDate = new Date(firstDateStr);
  const lastDate = new Date(lastDateStr);

  // Get the Monday of the first week
  const getMonday = (date: Date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    return new Date(d.setDate(diff));
  };

  const startMonday = getMonday(firstDate);
  const endMonday = getMonday(lastDate);

  // Group data into weeks
  const weeks: WeekRow[] = [];
  const formatDate = (date: Date) => {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Iterate through each week
  for (
    let weekStart = new Date(startMonday);
    weekStart <= endMonday;
    weekStart.setDate(weekStart.getDate() + 7)
  ) {
    const weekDays: DayCell[] = [];
    let weekHasData = false;

    // For each day of the week (Monday to Sunday)
    for (let i = 0; i < 7; i += 1) {
      const currentDate = new Date(weekStart);
      currentDate.setDate(weekStart.getDate() + i);
      const dateString = currentDate.toISOString().split("T")[0];

      const dayData = dateToDataMap.get(dateString);

      if (dayData) {
        weekHasData = true;
      }

      weekDays.push(transformDayData(dayData));
    }

    // Only add week if it has at least one day with data
    if (weekHasData) {
      // End date is always Sunday (6 days after Monday = 7 days total)
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weeks.push({
        id: weeks.length + 1,
        dateStart: formatDate(weekStart), // Always start from Monday
        dateEnd: formatDate(weekEnd), // Always end on Sunday (7 days from Monday)
        days: weekDays,
      });
    }
  }

  return weeks;
};

type Props = {
  selectedMarket?: { _id?: string; name?: string };
};

const PanaChartTableData: React.FC<Props> = ({ selectedMarket }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const dispatch = useAppDispatch();
  const { data: resultsFromStore, loading: resultsLoading } = useAppSelector(
    (state) => state.marketResults
  );

  const [data, setData] = useState<WeekRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMobileView = isMobile;

  // Fetch data when market changes
  useEffect(() => {
    let isMounted = true;
    if (!selectedMarket || !selectedMarket._id) {
      setData([]);
      setError(null);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!selectedMarket._id) {
          throw new Error("Market ID is required");
        }
        const result = await dispatch(
          fetchMarketResultsByMarketAndGameType({
            marketsId: selectedMarket._id as string,
            gameType: "pana",
          })
        ).unwrap();

        if (!isMounted) return;

        if (result?.data) {
          const transformedData = transformDataToTableFormat(result.data as MarketResult[]);
          setData(transformedData);
        } else {
          
          setData([]);
        }
      } catch (err: any) {
        if (!isMounted) return;
        console.error("Error fetching market results:", err);
        setError(err?.message || "Failed to fetch market results");
        setData([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [dispatch, selectedMarket]);

  const cellBaseSx = useMemo(
    () => ({
      border: "1px solid #e0e0e0",
      padding: { xs: "2px 4px", sm: "4px 6px", md: "6px 8px" },
      textAlign: "center",
    }),
    []
  );

  const renderMobileTable = () => (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 2,
        overflow: "hidden",
        maxWidth: "100%",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <Table size="small" sx={{ width: "100%" }}>
        <TableHead>
          <TableRow sx={{ background: "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%)" }}>
            <TableCell
              sx={{
                ...cellBaseSx,
                color: "#fff",
                fontWeight: 800,
                fontSize: "0.72rem",
                minWidth: 90,
                whiteSpace: "nowrap",
                position: "sticky",
                left: 0,
                zIndex: 3,
                background: "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%)",
              }}
            >
              Date Range
            </TableCell>
            {dayNames.map((day) => (
              <TableCell
                key={day}
                sx={{
                  ...cellBaseSx,
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: "0.7rem",
                  textAlign: "center",
                  minWidth: 72,
                  background: "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%)",
                }}
              >
                {day}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((item, rowIdx) => (
            <TableRow
              key={item.id}
              sx={{
                backgroundColor: rowIdx % 2 === 0 ? "#ffffff" : "#f8f9fb",
                "&:hover": { backgroundColor: "#f3f6fb" },
              }}
            >
              <TableCell
                sx={{
                  ...cellBaseSx,
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  color: "#111827",
                  position: "sticky",
                  left: 0,
                  zIndex: 2,
                  backgroundColor: rowIdx % 2 === 0 ? "#ffffff" : "#f8f9fb",
                  boxShadow: "2px 0 4px rgba(0,0,0,0.06)",
                  minWidth: 90,
                }}
              >
                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.25 }}>
                  <Typography sx={{ fontSize: "0.7rem", fontWeight: 600, color: "#1b3153" }}>
                    {item.dateStart}
                  </Typography>
                  <Typography sx={{ fontSize: "0.65rem", fontWeight: 500, color: "#6b7280" }}>
                    {item.dateEnd}
                  </Typography>
                </Box>
              </TableCell>

              {item.days.map((dayData, colIdx) => (
                <TableCell
                  key={`${item.id}-${colIdx}`}
                  sx={{
                    ...cellBaseSx,
                    minWidth: 72,
                    textAlign: "center",
                    backgroundColor: rowIdx % 2 === 0 ? "#ffffff" : "#f8f9fb",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 0.4,
                    }}
                  >
                    <Typography sx={{ fontSize: "0.55rem", color: "#6b7280", lineHeight: 1 }}>
                      {dayData.top}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "1rem",
                        fontWeight: 800,
                        color: dayData.isRed ? "#dc2626" : "#111827",
                        lineHeight: 1.1,
                      }}
                    >
                      {dayData.middle}
                    </Typography>
                    <Typography sx={{ fontSize: "0.55rem", color: "#6b7280", lineHeight: 1 }}>
                      {dayData.bottom}
                    </Typography>
                  </Box>
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  if (loading || resultsLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: 200,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        p: { xs: 0, sm: 1, md: 2 },
        backgroundColor: "transparent",
        width: "100%",
        overflow: "hidden",
      }}
    >
      <Box sx={{ position: "relative", mb: { xs: 1, sm: 1.5 } }}>
        <GameAppBar
          title="Single Pana Chart"
          showDate={false}
          showTimeLeft={false}
          showBalance={false}
          showLogo
          backgroundColor="linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%)"
        />
        <Box sx={{ pt: { xs: 9, sm: 10 } }} />
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {data.length === 0 ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: { xs: 200, sm: 250, md: 300 },
            py: { xs: 4, sm: 5, md: 6 },
            px: { xs: 2, sm: 3 },
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
          }}
        >
          <Typography
            variant="body1"
            sx={{
              fontSize: { xs: "0.875rem", sm: "1rem", md: "1.125rem" },
              fontWeight: 500,
              color: "text.secondary",
              textAlign: "center",
            }}
          >
            No Data Available
          </Typography>
        </Box>
      ) : isMobileView ? (
        renderMobileTable()
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 2,
            overflowX: "auto",
            overflowY: "auto",
            maxWidth: "100%",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            "&:hover": {
              boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
            },
            "&::-webkit-scrollbar": {
              height: { xs: "6px", sm: "8px" },
              width: { xs: "6px", sm: "8px" },
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "rgba(0, 0, 0, 0.02)",
              borderRadius: 4,
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "rgba(0, 0, 0, 0.1)",
              borderRadius: "4px",
              transition: "background-color 0.2s ease",
              "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.2)",
              },
            },
          }}
        >
          <Table
            aria-label="responsive table"
            size={isMobile ? "small" : "medium"}
            sx={{
              minWidth: { xs: "300px", sm: "400px"},
              width: "100%",
            }}
          >
            <TableHead
              sx={{
                background: "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%)",
                position: "sticky",
                top: 0,
                zIndex: 10,
              }}
            >
              <TableRow>
                <TableCell
                  sx={{
                    ...cellBaseSx,
                    // width: { xs: "100px", sm: "120px", md: "140px" },
                    // minWidth: { xs: "100px", sm: "120px", md: "140px" },
                    fontWeight: 700,
                    fontSize: { xs: "0.6875rem", sm: "0.8125rem", md: "0.875rem" },
                    whiteSpace: "nowrap",
                    color: "#fff !important",
                    background:
                      "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%) !important",
                    position: "sticky",
                    left: 0,
                    zIndex: 1111,
                    boxShadow: "2px 0 4px rgba(0,0,0,0.15)",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                    borderRight: "1px solid rgba(255,255,255,0.2)",
                  }}
                >
                  Date
                </TableCell>
                {dayNames.map((day) => (
                  <TableCell
                    key={day}
                    sx={{
                      ...cellBaseSx,
                      // minWidth: { xs: "80px", sm: "100px", md: "110px" },
                      // width: { xs: "80px", sm: "100px", md: "110px" },
                      fontWeight: 700,
                      fontSize: { xs: "0.6875rem", sm: "0.75rem", md: "0.875rem" },
                      whiteSpace: "nowrap",
                      color: "#fff !important",
                      background:
                        "linear-gradient(135deg, #1b3153 0%, #2d4a7c 100%) !important",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      borderRight: "1px solid rgba(255,255,255,0.2)",
                      "&:last-of-type": {
                        borderRight: "none",
                      },
                    }}
                  >
                    {day}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {data.map((item) => (
                <TableRow
                  key={item.id}
                  sx={{
                    "&:hover": {
                      backgroundColor: "rgba(27, 49, 83, 0.03)",
                      transition: "background-color 0.2s ease",
                    },
                    "&:nth-of-type(even)": {
                      backgroundColor: "rgba(0, 0, 0, 0.02)",
                    },
                  }}
                >
                  <TableCell
                    sx={{
                      ...cellBaseSx,
                      verticalAlign: "center",
                      fontSize: {
                        xs: "0.625rem",
                        sm: "0.6875rem",
                        md: "0.75rem",
                      },
                      backgroundColor: "#fff",
                      position: "sticky",
                      left: 0,
                      zIndex: 1111,
                      boxShadow: "2px 0 4px rgba(0,0,0,0.08)",
                      minWidth: { xs: "100px", sm: "120px", md: "140px" },
                      width: { xs: "100px", sm: "120px", md: "140px" },
                      fontWeight: 500,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        gap: { xs: 0.1, sm: 0.2 },
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: {
                            xs: "0.55rem",
                            sm: "0.65rem",
                            md: "0.75rem",
                          },
                          lineHeight: 1.2,
                        }}
                      >
                        {item.dateStart}
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: "bold",
                          my: "1px",
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.6rem",
                            md: "0.7rem",
                          },
                          lineHeight: 1,
                        }}
                      >
                        -
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: {
                            xs: "0.55rem",
                            sm: "0.65rem",
                            md: "0.75rem",
                          },
                          lineHeight: 1.2,
                        }}
                      >
                        {item.dateEnd}
                      </Typography>
                    </Box>
                  </TableCell>

                  {item.days.map((dayData, i) => {
                    // Convert top and bottom to string and split into digits/characters
                    const topStr = String(dayData.top);
                    const bottomStr = String(dayData.bottom);
                    const topDigits = topStr.split("").slice(0, 3);
                    const bottomDigits = bottomStr.split("").slice(0, 3);

                    // Pad arrays to ensure 3 items for consistent layout
                    while (topDigits.length < 3) topDigits.push("");
                    while (bottomDigits.length < 3) bottomDigits.push("");

                    return (
                      <TableCell
                        key={i}
                        sx={{
                          ...cellBaseSx,
                          fontSize: {
                            xs: "0.5rem",
                            sm: "0.65rem",
                            md: "0.75rem",
                          },
                          verticalAlign: "center",
                          position: "relative",
                          minWidth: { xs: "80px", sm: "100px", md: "120px" },
                          width: { xs: "80px", sm: "100px", md: "120px" },
                          minHeight: { xs: "60px", sm: "75px", md: "90px" },
                          padding: { xs: "2px 4px", sm: "4px 6px", md: "6px 8px" },
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: { xs: 0.25, sm: 0.5, md: 0.75 },
                            py: { xs: 0.25, sm: 0.5, md: 0.75 },
                            height: "100%",
                            width: "100%",
                            minHeight: {
                              xs: "56px",
                              sm: "67px",
                              md: "78px",
                            },
                          }}
                        >
                          {/* Left side - Top digits stacked vertically */}
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: { xs: 0.1, sm: 0.15, md: 0.2 },
                              flex: "0 0 auto",
                              minWidth: { xs: "16px", sm: "20px", md: "24px" },
                              width: { xs: "16px", sm: "20px", md: "24px" },
                            }}
                          >
                            {topDigits.map((digit, idx) => (
                              <Typography
                                key={idx}
                                sx={{
                                  fontSize: {
                                    xs: "0.6rem",
                                    sm: "0.75rem",
                                    md: "0.9rem",
                                  },
                                  fontWeight: "700",
                                  color: digit ? "#666" : "transparent",
                                  lineHeight: 1,
                                  minHeight: {
                                    xs: "12px",
                                    sm: "15px",
                                    md: "18px",
                                  },
                                  height: {
                                    xs: "12px",
                                    sm: "15px",
                                    md: "18px",
                                  },
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "100%",
                                }}
                              >
                                {digit || " "}
                              </Typography>
                            ))}
                          </Box>

                          {/* Center - Middle number (large) */}
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flex: "1 1 auto",
                              minWidth: 0,
                              maxWidth: "100%",
                              position: "relative",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: {
                                  xs: "1.125rem",
                                  sm: "1.5rem",
                                  md: "1.875rem",
                                },
                                fontWeight: 900,
                                color: dayData.isRed ? "#dc2626" : "#111827",
                                lineHeight: 1,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                maxWidth: "100%",
                                textShadow: dayData.isRed
                                  ? "0 1px 2px rgba(220, 38, 38, 0.2)"
                                  : "none",
                              }}
                            >
                              {dayData.middle}
                            </Typography>
                          </Box>

                          {/* Right side - Bottom digits stacked vertically */}
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: { xs: 0.1, sm: 0.15, md: 0.2 },
                              flex: "0 0 auto",
                              minWidth: { xs: "16px", sm: "20px", md: "24px" },
                              width: { xs: "16px", sm: "20px", md: "24px" },
                            }}
                          >
                            {bottomDigits.map((digit, idx) => (
                              <Typography
                                key={idx}
                                sx={{
                                  fontSize: {
                                    xs: "0.6rem",
                                    sm: "0.75rem",
                                    md: "0.9rem",
                                  },
                                  fontWeight: "700",
                                  color: digit ? "#666" : "transparent",
                                  lineHeight: 1,
                                  minHeight: {
                                    xs: "12px",
                                    sm: "15px",
                                    md: "18px",
                                  },
                                  height: {
                                    xs: "12px",
                                    sm: "15px",
                                    md: "18px",
                                  },
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: "100%",
                                }}
                              >
                                {digit || " "}
                              </Typography>
                            ))}
                          </Box>
                        </Box>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default PanaChartTableData;

