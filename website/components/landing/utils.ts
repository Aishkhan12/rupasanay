import type { Market } from "@/redux/services/marketsService";

export const formatGameType = (gameType: string | undefined | null): string => {
  if (!gameType) return "";
  return gameType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

export const getMarketNumbers = (market: Market): string => {
  const latest = market.latestMarketResult;
  if (!latest) return "***_***_***";

  if (typeof latest === "string" || typeof latest === "number") {
    return String(latest);
  }

  const { result, numbers, openPana, openDigit, closePana, closeDigit } =
    (latest as Record<string, unknown>) || {};

  if (typeof result === "string" && result.trim()) return result;
  if (typeof numbers === "string" && numbers.trim()) return numbers;

  const parts = [openPana, openDigit, closePana, closeDigit].filter(
    (value) => typeof value === "string" && value.trim()
  ) as string[];

  if (parts.length) return parts.join(" ");

  return "***_***_***";
};

export const getMarketId = (market: Market): string =>
  String(market._id || market.id || "");
