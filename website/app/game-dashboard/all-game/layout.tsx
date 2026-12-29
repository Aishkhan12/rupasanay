"use client";

import { useGuardPlayableMarket } from "@/hooks/useGuardPlayableMarket";

export default function AllGameLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useGuardPlayableMarket();
  return children;
}
