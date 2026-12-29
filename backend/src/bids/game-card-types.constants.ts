/**
 * Game Card Types Constants
 * Defines the available game card types with their display names and values
 * This matches the frontend GameCardTypes structure
 */
export interface GameCardType {
  name: string;
  value: string;
}

export const GameCardTypes: GameCardType[] = [
  { name: "Single Digit", value: "single_digit" },
  { name: "Single Digits Bulk", value: "single_digit_bulk" },
  { name: "Jodi Digit", value: "jodi_digit" },
  { name: "Jodi Digits Bulk", value: "jodi_digit_bulk" },
  { name: "Single Pana", value: "single_pana" },
  { name: "Single Pana Bulk", value: "single_pana_bulk" },
  { name: "Double Pana", value: "double_pana" },
  { name: "Double Pana Bulk", value: "double_pana_bulk" },
  { name: "Triple Pana", value: "triple_pana" },
  { name: "SP, DP, TP", value: "sp_dp_tp" },
  { name: "SP Motor", value: "sp_motor" },
  { name: "DP Motor", value: "dp_motor" },
  { name: "Half Sangam", value: "half_sangam" },
  { name: "Full Sangam", value: "full_sangam" },
  { name: "Group Jodi", value: "group_jodi" },
  { name: "Group Pana", value: "group_pana" },
];

