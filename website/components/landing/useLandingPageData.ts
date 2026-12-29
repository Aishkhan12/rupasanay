"use client";

import { useEffect, useRef } from "react";
import { useAppDispatch } from "@/redux/hooks";
import { fetchGameTypeRates } from "@/redux/slices/gameTypeRatesSlice";
import { fetchAllMarkets } from "@/redux/slices/marketsSlice";
import { fetchFaqList } from "@/redux/slices/faqsSlice";
import { fetchHelpSupportList } from "@/redux/slices/helpSupportSlice";

export function useLandingPageData() {
  const dispatch = useAppDispatch();
  const hasFetchedInitialData = useRef(false);

  useEffect(() => {
    if (hasFetchedInitialData.current) return;
    hasFetchedInitialData.current = true;
    dispatch(fetchGameTypeRates());
    dispatch(fetchAllMarkets());
    dispatch(fetchFaqList());
    dispatch(fetchHelpSupportList());
  }, [dispatch]);
}
