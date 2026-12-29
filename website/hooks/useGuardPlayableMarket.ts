"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchMarketById } from "@/redux/slices/marketsSlice";
import { toastError } from "@/utils/toast";
import {
  GAME_DISABLED_MESSAGE,
  MARKET_UNAVAILABLE_MESSAGE,
  isMarketDisabled,
  isMarketHidden,
  isMarketPlayable,
} from "@/utils/marketAccess";

function getStoredMarket() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("selectedMarket") || "null");
  } catch {
    return null;
  }
}

export function useGuardPlayableMarket() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const marketId = searchParams.get("marketId");
  const isStarline =
    searchParams.get("isStarline") === "1" ||
    (pathname || "").includes("starline-game-select");
  const { currentMarket } = useAppSelector((state) => state.markets);

  useEffect(() => {
    if (!marketId || isStarline) return;
    dispatch(fetchMarketById(marketId));
  }, [dispatch, isStarline, marketId]);

  useEffect(() => {
    if (!marketId) return;

    if (isStarline) {
      const stored = getStoredMarket();
      const source = stored?.market || stored;
      if (source && isMarketDisabled(source)) {
        toastError(GAME_DISABLED_MESSAGE);
        router.replace("/game-dashboard");
      }
      return;
    }

    if (!currentMarket) return;

    const currentId =
      (currentMarket as { _id?: string; id?: string })._id ||
      (currentMarket as { _id?: string; id?: string }).id;
    if (!currentId || String(currentId) !== String(marketId)) return;

    if (!isMarketPlayable(currentMarket)) {
      toastError(
        isMarketHidden(currentMarket)
          ? MARKET_UNAVAILABLE_MESSAGE
          : GAME_DISABLED_MESSAGE
      );
      router.replace("/game-dashboard");
    }
  }, [currentMarket, isStarline, marketId, router]);
}
