import type { RoundResult } from "./types";

/** Full value of a round before a hint. */
export const ROUND_VALUE = 1000;
/** What the hint shown after a wrong guess costs. */
export const HINT_COST = 120;
/** The answer range: 1500 to 1919 in decade steps. */
const GRID_START = 1500;
const GRID_END = 1910;
const GRID_STEP = 10;

export const DECADES: number[] = Array.from(
  { length: (GRID_END - GRID_START) / GRID_STEP + 1 },
  (_, i) => GRID_START + i * GRID_STEP,
);

export const CENTURIES: number[] = [1500, 1600, 1700, 1800, 1900];

/** "1660–1669": unambiguous, and short enough for the slider readout. */
export function decadeLabel(decade: number): string {
  return `${decade}–${decade + 9}`;
}

/** "16th" for the tick under the slider that starts at 1500. */
export function centuryLabel(century: number): string {
  return `${Number(String(century).slice(0, 2)) + 1}th`;
}

export function isGridDecade(value: number): boolean {
  return DECADES.includes(value);
}

/** How many decades a guess is off. Rounded so a stray 5 cannot flip a step. */
export function gapInDecades(guess: number, answer: number): number {
  return Math.round(Math.abs(guess - answer) / GRID_STEP);
}

/**
 * Distance ladder. Monotone: a farther guess never pays more. Exact pays the
 * full round, one decade off still pays most of it, a wrong century pays
 * almost nothing.
 */
export function scoreForGap(gap: number): number {
  const g = Math.max(0, Math.round(gap));
  if (g === 0) return 1000;
  if (g === 1) return 850;
  if (g === 2) return 650;
  if (g === 3) return 450;
  if (g <= 5) return 200;
  if (g <= 10) return 80;
  return 0;
}

/** Points for one round: the ladder minus the hint, never below 0. */
export function roundPoints(
  guess: number,
  answer: number,
  hintsShown: number,
): number {
  const base = scoreForGap(gapInDecades(guess, answer));
  const cost = HINT_COST * Math.max(0, Math.round(hintsShown));
  return Math.max(0, base - cost);
}

export function totalPoints(results: RoundResult[]): number {
  return results.reduce((sum, r) => sum + r.points, 0);
}

export function maxPoints(rounds: number): number {
  return ROUND_VALUE * rounds;
}

export interface Verdict {
  label: string;
  text: string;
}

export function verdict(total: number, max: number): Verdict {
  const share = max === 0 ? 0 : total / max;
  if (share >= 0.85) {
    return {
      label: "Kitchen historian",
      text: "You date a dish like an archivist: ingredients, spelling and technique read like a calendar to you.",
    };
  }
  if (share >= 0.65) {
    return {
      label: "Archive fox",
      text: "Steady through the centuries. A few recipes caught you out by decades, but the trail was usually warm.",
    };
  }
  if (share >= 0.42) {
    return {
      label: "Solid dating",
      text: "The rough direction is right. The New World and baking powder are where the points you missed are hiding.",
    };
  }
  if (share >= 0.2) {
    return {
      label: "Same century, wrong decade",
      text: "You often get the century and rarely the decade. Check the cheat sheet for when tomato, sugar and baking powder arrived.",
    };
  }
  return {
    label: "Time traveller without a calendar",
    text: "All wrong, but that is a start: the reveals are half the game. Another round?",
  };
}

/** What a wrong guess is told: a vague direction, never the distance. */
type MissDirection =
  | "close"
  | "a little too early"
  | "a little too late"
  | "much too early"
  | "much too late";

/**
 * The words a miss earns (Evan, 2026-11-28: "just say more vaguely how far off
 * you are"). A count of decades or years hands the answer to the player, so
 * the neighbouring decade is "close", a few decades are "a little", the rest
 * "much"; the direction alone comes from which side of the answer the guess
 * fell on.
 */
export function missDirection(guess: number, answer: number): MissDirection {
  const gap = gapInDecades(guess, answer);
  if (gap <= 1) return "close";
  const size = gap <= 3 ? "a little" : "much";
  return `${size} too ${guess < answer ? "early" : "late"}`;
}
