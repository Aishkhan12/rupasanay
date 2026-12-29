export function isMarketHidden(
  market?: { hideOpen?: string } | null
): boolean {
  return market?.hideOpen === "enable";
}

export function isMarketDisabled(
  market?: { disableGame?: string } | null
): boolean {
  return market?.disableGame === "yes";
}

export function isMarketPlayable(
  market?: { hideOpen?: string; disableGame?: string } | null
): boolean {
  return !!market && !isMarketHidden(market) && !isMarketDisabled(market);
}

export const GAME_DISABLED_MESSAGE =
  "This game is currently disabled. You cannot place bids.";

export const MARKET_UNAVAILABLE_MESSAGE = "This market is not available.";
