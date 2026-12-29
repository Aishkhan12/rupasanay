"use client";

import {
  Box,
  Container,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useAppSelector } from "@/redux/hooks";
import type { GameTypeRate } from "@/redux/services/gameTypeRatesService";
import type { RootState } from "@/redux/store";
import { STARLINE_ENABLED } from "@/constants/features";
import { LANDING_NAVY, sectionTitleSx } from "./constants";
import { formatGameType } from "./utils";

const headerCellSx = {
  color: "#fff",
  fontWeight: 700,
  fontSize: { xs: "0.85rem", sm: "0.95rem", md: "1rem" },
  py: { xs: 1.5, md: 2 },
  px: { xs: 1.5, md: 2 },
} as const;

const bodyCellSx = {
  fontWeight: 500,
  fontSize: { xs: "0.8rem", sm: "0.875rem", md: "1rem" },
  py: { xs: 1.25, md: 2 },
  px: { xs: 1.5, md: 2 },
} as const;

export default function RateChartSection() {
  const {
    rates: rateChartData,
    loading: ratesLoading,
    error: ratesError,
  } = useAppSelector((state: RootState) => state.gameTypeRates);

  return (
    <Box
      component="section"
      sx={{
        background: "linear-gradient(135deg, #ffebee 10%, #e3f2fd 100%)",
        py: { xs: 4, sm: 5, md: 6 },
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
        <Typography
          variant="h2"
          component="h2"
          sx={{
            ...sectionTitleSx,
            mb: { xs: 3, md: 4 },
            textAlign: "center",
            textTransform: "uppercase",
          }}
        >
          RATE CHART
        </Typography>
        <TableContainer
          component={Paper}
          sx={{
            borderRadius: { xs: 1, md: 2 },
            boxShadow: 2,
            maxWidth: { xs: "100%", md: "800px" },
            mx: "auto",
            overflowX: "auto",
          }}
        >
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: LANDING_NAVY }}>
                <TableCell
                  sx={{
                    ...headerCellSx,
                    borderRight: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  Game type
                </TableCell>
                <TableCell
                  sx={{
                    ...headerCellSx,
                    ...(STARLINE_ENABLED
                      ? { borderRight: "1px solid rgba(255,255,255,0.1)" }
                      : {}),
                  }}
                >
                  Main Market
                </TableCell>
                {STARLINE_ENABLED && (
                  <TableCell sx={headerCellSx}>Starline</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {ratesLoading ? (
                <TableRow>
                  <TableCell colSpan={STARLINE_ENABLED ? 3 : 2} align="center" sx={{ py: 4 }}>
                    Loading rates...
                  </TableCell>
                </TableRow>
              ) : ratesError ? (
                <TableRow>
                  <TableCell
                    colSpan={STARLINE_ENABLED ? 3 : 2}
                    align="center"
                    sx={{ py: 4, color: "error.main" }}
                  >
                    Error: {ratesError}
                  </TableCell>
                </TableRow>
              ) : rateChartData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={STARLINE_ENABLED ? 3 : 2} align="center" sx={{ py: 4 }}>
                    No rate data available
                  </TableCell>
                </TableRow>
              ) : (
                rateChartData.map((row: GameTypeRate, index: number) => (
                  <TableRow
                    key={row.id || index}
                    sx={{
                      "&:nth-of-type(odd)": { bgcolor: "#f5f5f5" },
                      "&:hover": { bgcolor: "#e3f2fd" },
                    }}
                  >
                    <TableCell
                      sx={{
                        ...bodyCellSx,
                        fontWeight: row.gameType ? 600 : 400,
                        borderRight: "1px solid #e0e0e0",
                      }}
                    >
                      {formatGameType(row.gameType)}
                    </TableCell>
                    <TableCell
                      sx={{
                        ...bodyCellSx,
                        ...(STARLINE_ENABLED
                          ? { borderRight: "1px solid #e0e0e0" }
                          : {}),
                      }}
                    >
                      {`1/- Rs ka ${row.multiplyBy}/- Rs`}
                    </TableCell>
                    {STARLINE_ENABLED && (
                      <TableCell sx={bodyCellSx}>
                        {row.starline || "NA"}
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Container>
    </Box>
  );
}
