import { GameType } from './bid.schema';

// Game types that don't have their own Rate Card and instead reuse another
// game type's rate + display name everywhere in the project (bid creation,
// win settlement, Market Data, Passbook, etc.):
// - Group Jodi is priced/labeled like Jodi Digit
// - Group Pana, SP Motor are priced/labeled like Single Pana
// - DP Motor is priced/labeled like Double Pana
// - TP Motor is priced/labeled like Triple Pana
export const GAME_TYPE_RATE_ALIASES: Record<string, string> = {
  [GameType.GROUP_JODI]: GameType.JODI_DIGIT,
  [GameType.GROUP_PANA]: GameType.SINGLE_PANA,
  [GameType.DP_MOTOR]: GameType.DOUBLE_PANA,
  [GameType.SP_MOTOR]: GameType.SINGLE_PANA,
  [GameType.TP_MOTOR]: GameType.TRIPLE_PANA,
};

// Normalize an aliased gameType (e.g. group_jodi) to the type it's actually
// priced/settled as (e.g. jodi_digit). Non-aliased types are returned as-is.
export function resolveGameType(gameType: string): string {
  return GAME_TYPE_RATE_ALIASES[gameType] || gameType;
}
