const IST_OFFSET_MINUTES = 330; // Asia/Kolkata, UTC+05:30 (no DST)
const MINUTES_IN_DAY = 24 * 60;

/**
 * Minutes since midnight (IST) for a market time.
 * Handles Date objects / ISO strings (stored in UTC) and plain "hh:mm AM" / "HH:mm" strings.
 */
export function toIstMinutesOfDay(value: Date | string | null | undefined): number | null {
  if (!value) return null;

  if (typeof value === 'string' && !/\d{4}-\d{2}-\d{2}/.test(value)) {
    const time = value.trim().toUpperCase();
    const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    if (match[3] === 'PM' && hours !== 12) hours += 12;
    if (match[3] === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  }

  const date = value instanceof Date ? value : new Date(value);
  if (isNaN(date.getTime())) return null;
  return (date.getUTCHours() * 60 + date.getUTCMinutes() + IST_OFFSET_MINUTES) % MINUTES_IN_DAY;
}

export function currentIstMinutesOfDay(now: Date = new Date()): number {
  return toIstMinutesOfDay(now) as number;
}

/**
 * Orders markets for users: open markets first by time of day, closed (or disabled) markets
 * after them, also by time of day.
 */
export function sortMarketsByTime<T>(
  markets: T[],
  getTime: (market: T) => number | null,
  isOpen: (market: T, nowMinutes: number) => boolean,
): T[] {
  const nowMinutes = currentIstMinutesOfDay();
  return markets
    .map((market) => ({
      market,
      open: isOpen(market, nowMinutes),
      time: getTime(market) ?? Number.MAX_SAFE_INTEGER,
    }))
    .sort((a, b) => Number(b.open) - Number(a.open) || a.time - b.time)
    .map(({ market }) => market);
}
