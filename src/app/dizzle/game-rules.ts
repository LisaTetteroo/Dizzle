import { FlagScoring, GemScoring } from "./models/board.model";

/* =========================
   Player and round rules
   ========================= */
export function getTotalRounds(playerCount: number): number {
  const roundsPerPlayerCount: Record<number, number> = {
    1: 10,
    2: 6,
    3: 4,
    4: 3
  };

  return roundsPerPlayerCount[playerCount] ?? 10;
}

/* =========================
   Scoring rules
   ========================= */

export const DEFAULT_GEM_SCORING: GemScoring = {
  purple: 1,
  green: 2,
  blue: 3,
  yellow: 1,
  coral: 3,
  pink: 2
};

export const DEFAULT_FLAG_SCORING: FlagScoring = {
  1: 10,
  2: 6,
  3: 3,
  4: 1
};

export const BOMB_POINTS = -2;
export const POOP_POINTS = -3;
