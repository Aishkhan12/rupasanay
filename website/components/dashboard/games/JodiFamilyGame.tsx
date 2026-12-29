"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
} from "@mui/material";
import { Icon } from "@iconify/react";
import GameAppBar from "@/components/dashboard/custom/GameAppBar";
import GameBottomBar from "@/components/dashboard/custom/GameBottomBar";
import BidListTable from "@/components/dashboard/custom/BidListTable";

interface JodiFamilyEntry {
  id: string;
  jodi: string;
  points: number;
}

const PRIMARY = "#5B1A8D";

// Group Jodi Input-Output Mapping Table
const GROUP_JODI_MAPPING: Record<string, string[]> = {
  // Pair 1: Input "00, 11, 22, 33, 44, 55, 66, 77, 88, 99"
  "00": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "11": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "22": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "33": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "44": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "55": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "66": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "77": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "88": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],
  "99": ["00", "11", "22", "33", "44", "55", "66", "77", "88", "99"],

  // Pair 2: Input "5, 16, 27, 38, 49, 50, 61, 72, 83, 94"
  "5": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "05": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "16": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "27": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "38": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "49": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "50": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "61": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "72": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "83": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],
  "94": ["05", "16", "27", "38", "49", "50", "61", "72", "83", "94"],

  // Pair 3: Input "1, 6, 10, 15, 51, 56, 60, 65"
  "1": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "01": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "6": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "06": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "10": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "15": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "51": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "56": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "60": ["01", "06", "10", "15", "51", "56", "60", "65"],
  "65": ["01", "06", "10", "15", "51", "56", "60", "65"],

  // Pair 4: Input "2, 7, 20, 25, 52, 57, 70, 75"
  "2": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "02": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "7": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "07": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "20": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "25": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "52": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "57": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "70": ["02", "07", "20", "25", "52", "57", "70", "75"],
  "75": ["02", "07", "20", "25", "52", "57", "70", "75"],

  // Pair 5: Input "12, 17, 21, 26, 62, 67, 71, 76"
  "12": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "17": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "21": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "26": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "62": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "67": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "71": ["12", "17", "21", "26", "62", "67", "71", "76"],
  "76": ["12", "17", "21", "26", "62", "67", "71", "76"],

  // Pair 6: Input "3, 8, 30, 35, 53, 58, 80, 85"
  "3": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "03": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "8": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "08": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "30": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "35": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "53": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "58": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "80": ["03", "08", "30", "35", "53", "58", "80", "85"],
  "85": ["03", "08", "30", "35", "53", "58", "80", "85"],

  // Pair 7: Input "13, 18, 31, 36, 63, 68, 81, 86"
  "13": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "18": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "31": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "36": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "63": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "68": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "81": ["13", "18", "31", "36", "63", "68", "81", "86"],
  "86": ["13", "18", "31", "36", "63", "68", "81", "86"],

  // Pair 8: Input "23, 28, 32, 37, 73, 78, 82, 87"
  "23": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "28": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "32": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "37": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "73": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "78": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "82": ["23", "28", "32", "37", "73", "78", "82", "87"],
  "87": ["23", "28", "32", "37", "73", "78", "82", "87"],

  // Pair 9: Input "4, 9, 40, 45, 54, 59, 90, 95"
  "4": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "04": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "9": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "09": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "40": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "45": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "54": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "59": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "90": ["04", "09", "40", "45", "54", "59", "90", "95"],
  "95": ["04", "09", "40", "45", "54", "59", "90", "95"],

  // Pair 10: Input "14, 19, 41, 46, 64, 69, 91, 96"
  "14": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "19": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "41": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "46": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "64": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "69": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "91": ["14", "19", "41", "46", "64", "69", "91", "96"],
  "96": ["14", "19", "41", "46", "64", "69", "91", "96"],

  // Pair 11: Input "24, 29, 42, 47, 74, 79, 92, 97"
  "24": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "29": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "42": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "47": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "74": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "79": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "92": ["24", "29", "42", "47", "74", "79", "92", "97"],
  "97": ["24", "29", "42", "47", "74", "79", "92", "97"],

  // Pair 12: Input "34, 39, 43, 48, 84, 89, 93, 98"
  "34": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "39": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "43": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "48": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "84": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "89": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "93": ["34", "39", "43", "48", "84", "89", "93", "98"],
  "98": ["34", "39", "43", "48", "84", "89", "93", "98"],
};

export default function JodiFamilyGame() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const marketId = searchParams.get("marketId") || undefined;
  const gameTypeParam = searchParams.get("gameType") || "jodi_family";

  const [jodi, setJodi] = useState<string>("");
  const [points, setPoints] = useState<string>("");
  const [entries, setEntries] = useState<JodiFamilyEntry[]>([]);

  const handleBack = () => router.back();

  const handleJodiChange = (value: string) => {
    // Only allow numbers, max 2 digits
    const numericValue = value.replace(/\D/g, "").slice(0, 2);
    setJodi(numericValue);
  };

  const handlePointsChange = (value: string) => {
    // Only allow numbers
    const numericValue = value.replace(/\D/g, "");
    setPoints(numericValue);
  };

  const handleGenerate = () => {
    if (!jodi || jodi.trim() === "") {
      alert("Please enter a Jodi.");
      return;
    }

    if (!points || Number(points) <= 0) {
      alert("Please enter valid points.");
      return;
    }

    const jodiDigit = jodi.toString().trim();
    const pointValue = Number(points);

    // Try to find the mapping - check multiple formats
    let outputJodis: string[] | undefined = undefined;

    // First try exact match
    outputJodis = GROUP_JODI_MAPPING[jodiDigit];

    // If not found and it's a 2-digit number starting with 0, try without leading zero
    if (!outputJodis && jodiDigit.length === 2 && jodiDigit.startsWith("0")) {
      const withoutZero = jodiDigit.substring(1);
      outputJodis = GROUP_JODI_MAPPING[withoutZero];
    }

    // If not found and it's a single digit, try with leading zero
    if (!outputJodis && jodiDigit.length === 1) {
      const withZero = jodiDigit.padStart(2, "0");
      outputJodis = GROUP_JODI_MAPPING[withZero];
    }

    // If still not found, show error
    if (!outputJodis) {
      alert(`No mapping found for input: ${jodiDigit}`);
      return;
    }

    // Generate entries from the output jodis
    const generatedEntries: JodiFamilyEntry[] = [];
    outputJodis.forEach((outputJodi, index) => {
      // Values are already 2-digit in the mapping table, but pad as safety measure
      const formattedJodi = outputJodi.padStart(2, "0");

      // Check if entry already exists for this jodi
      const existingIndex = entries.findIndex((e) => e.jodi === formattedJodi);

      if (existingIndex !== -1) {
        // Update existing entry by adding points
        const updatedEntries = [...entries];
        updatedEntries[existingIndex] = {
          ...updatedEntries[existingIndex],
          points: updatedEntries[existingIndex].points + pointValue,
        };
        setEntries(updatedEntries);
      } else {
        // Create new entry
        generatedEntries.push({
          id: `${formattedJodi}-${Date.now()}-${index}`,
          jodi: formattedJodi,
          points: pointValue,
        });
      }
    });

    // Add new entries
    if (generatedEntries.length > 0) {
      setEntries((prev) => [...prev, ...generatedEntries]);
    }

    // Don't clear input fields - keep them so user can see what they entered
  };

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const totalBid = entries.length;
  const totalPoints = entries.reduce((sum, entry) => sum + entry.points, 0);

  const createPayload = useCallback(() => {
    const jodiMap: Record<string, number> = {};
    entries.forEach((item) => {
      const jodiKey = String(item.jodi).padStart(2, "0");
      if (jodiMap[jodiKey]) {
        jodiMap[jodiKey] += item.points;
      } else {
        jodiMap[jodiKey] = item.points;
      }
    });

    const bidTable = Object.keys(jodiMap)
      .map((jodiKey) => ({
        digit: jodiKey,
        bid: jodiMap[jodiKey],
      }))
      .sort((a, b) => parseInt(a.digit) - parseInt(b.digit));

    const payload = {
      marketId: marketId || "",
      gameType: gameTypeParam || "jodi_family",
      type: "open",
      bidTable: bidTable,
      totalBid: totalBid,
      totalPoints: totalPoints,
    };

    return payload;
  }, [entries, totalBid, totalPoints]);

  const handleSubmit = useCallback(async (payload: any) => {
    if (entries.length === 0) {
      return;
    }

    try {
      // TODO: Replace with actual API call
      // const response = await fetch('/api/submit-bid', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(payload),
      // });
      // const result = await response.json();

      // Clear entries after submission
      setEntries([]);
      setJodi("");
      setPoints("");
    } catch (error) {
      console.error('Error submitting bid:', error);
    }
  }, [entries]);

  const payload = useMemo(() => {
    if (entries.length === 0) return null;
    return createPayload();
  }, [entries, createPayload]);

  return (
    <Box
      sx={{
        width: "100%",
        minHeight: "100vh",
        bgcolor: "#fff",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#fff",
          pt: { xs: 13, sm: 13 }, // Space for fixed AppBar
          pb: { xs: 9, sm: 10 }, // Space for bottom bar
          maxWidth: 425,
          width: "100%",
          mx: "auto",
        }}
      >
        {/* Top Header Bar */}
        <GameAppBar
          title="JODI FAMILY"
          onBack={handleBack}
          showDate={true}
          showTimeLeft={true}
          showBalance={true}
          bidType="close"
          backgroundColor={PRIMARY}
        />

        {/* Main Content Area */}
        <Container
          maxWidth={false}
          sx={{
            px: 2,
            // py: 2,
          }}
        >
          {/* Title */}
          {/* <Typography
            sx={{
              textAlign: "center",
              fontWeight: 700,
              color: PRIMARY,
              mb: 1,
              fontSize: "1.2rem",
            }}
          >
            JODI FAMILY
          </Typography> */}

          {/* Input Fields */}
          <Box >
            {/* Enter Jodi */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1,
              }}
            >
              <Typography
                sx={{
                  color: PRIMARY,
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  minWidth: 120,
                }}
              >
                Enter Jodi :
              </Typography>
              <TextField
                size="small"
                placeholder="Enter Jodi"
                value={jodi}
                onChange={(e) => handleJodiChange(e.target.value)}
                type="text"
                inputProps={{ maxLength: 2 }}
                sx={{
                  flex: 1,
                  maxWidth: 200,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    height: 40,
                    "& fieldset": {
                      borderColor: PRIMARY,
                      borderWidth: 1.2,
                    },
                    "&:hover fieldset": {
                      borderColor: PRIMARY,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: PRIMARY,
                    },
                  },
                  "& .MuiInputBase-input": {
                    fontSize: "0.85rem",
                  },
                }}
              />
            </Box>

            {/* Enter Points */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1,
              }}
            >
              <Typography
                sx={{
                  color: PRIMARY,
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  minWidth: 120,
                }}
              >
                Enter Points :
              </Typography>
              <TextField
                size="small"
                placeholder="Enter Points"
                value={points}
                onChange={(e) => handlePointsChange(e.target.value)}
                type="text"
                sx={{
                  flex: 1,
                  maxWidth: 200,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    height: 40,
                    "& fieldset": {
                      borderColor: PRIMARY,
                      borderWidth: 1.2,
                    },
                    "&:hover fieldset": {
                      borderColor: PRIMARY,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: PRIMARY,
                    },
                  },
                  "& .MuiInputBase-input": {
                    fontSize: "0.85rem",
                  },
                }}
              />
            </Box>
          </Box>

          {/* GENERATE Button */}
          <Box sx={{ display: "flex", justifyContent: "center", mb: 1 }}>
            <Button
              variant="contained"
              onClick={handleGenerate}
              sx={{
                bgcolor: PRIMARY,
                color: "#fff",
                borderRadius: 2,
                px: 6,
                // py: 1.5,
                fontWeight: 700,
                fontSize: "0.85rem",
                textTransform: "uppercase",
                minWidth: 200,
                "&:hover": { bgcolor: "#4a148c" },
              }}
            >
              GENERATE
            </Button>
          </Box>

          {/* Bid List Table */}
          <BidListTable
            columns={[
              { key: "jodi", label: "JODI", flex: 1 },
              { key: "points", label: "POINT", flex: 1, align: "center" },
              { key: "action", label: "ACTION", minWidth: 60, align: "right" },
            ]}
            entries={entries}
            onDelete={handleRemoveEntry}
            primaryColor={PRIMARY}
            emptyMessage="No data found"
          />
        </Container>

        {/* Bottom Bar */}
        <GameBottomBar
          leftLabel="BIDS"
          leftValue={totalBid}
          middleLabel="POINTS"
          middleValue={totalPoints}
        marketId={marketId}
        gameType={gameTypeParam}
          rightButtonText="SUBMIT"
          payload={payload}
          onSubmit={handleSubmit}
          rightButtonVariant="contained"
          buttonBackgroundColor="#c62828"
          buttonHoverColor="#b71c1c"
          buttonDisabled={totalBid === 0}
        />
      </Box>
    </Box>
  );
}

