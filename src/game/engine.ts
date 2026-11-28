import type { RoundResult } from "./types";

/** Full value of a round before hints. */
export const ROUND_VALUE = 1000;
/** What one opened hint costs. */
export const HINT_COST = 120;
/** The answer grid: 1500 to 1919 in decade steps. */
const GRID_START = 1500;
const GRID_END = 1910;
const GRID_STEP = 10;

export const DECADES: number[] = Array.from(
  { length: (GRID_END - GRID_START) / GRID_STEP + 1 },
  (_, i) => GRID_START + i * GRID_STEP,
);

export const CENTURIES: number[] = [1500, 1600, 1700, 1800, 1900];

/** "1660–1669": unambiguous, and short enough for a button label. */
export function decadeLabel(decade: number): string {
  return `${decade}–${decade + 9}`;
}

/** The two digits a grid cell shows; the century lives in the row label. */
export function decadeCellLabel(decade: number): string {
  return String(decade % 100).padStart(2, "0");
}

/** "16. Jh." for the row that starts in 1500 (German counting: 1500–1599). */
export function centuryLabel(century: number): string {
  return `${Number(String(century).slice(0, 2)) + 1}. Jh.`;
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

/** Points for one round: the ladder minus what the hints cost, never below 0. */
export function roundPoints(
  guess: number,
  answer: number,
  hintsOpened: number,
): number {
  const base = scoreForGap(gapInDecades(guess, answer));
  const cost = HINT_COST * Math.max(0, Math.round(hintsOpened));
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
      label: "Küchenhistoriker:in",
      text: "Du datierst wie eine Archivarin: Zutaten, Sprache und Technik lesen sich für dich wie ein Kalender.",
    };
  }
  if (share >= 0.65) {
    return {
      label: "Archivfuchs",
      text: "Sicher durch die Jahrhunderte. Ein paar Rezepte haben dich um Jahrzehnte hereingelegt, aber die Spur war meistens heiß.",
    };
  }
  if (share >= 0.42) {
    return {
      label: "Solide Datierung",
      text: "Die grobe Richtung stimmt. Die Neue Welt und das Backpulver sind die zwei Hebel, an denen noch Punkte liegen.",
    };
  }
  if (share >= 0.2) {
    return {
      label: "Noch im selben Jahrhundert",
      text: "Du triffst das Jahrhundert oft, das Jahrzehnt selten. Schau im Spickzettel nach, wann Tomate, Zucker und Backpulver kamen.",
    };
  }
  return {
    label: "Zeitreisende:r ohne Kalender",
    text: "Alles daneben, aber das ist der Anfang: Die Auflösungen sind die halbe Miete. Zweiter Durchgang?",
  };
}

/** One line under a round in the reveal and the score table. */
export function gapVerdict(gap: number): string {
  if (gap === 0) return "genau getroffen";
  if (gap === 1) return "ein Jahrzehnt daneben";
  if (gap <= 10) return `${gap} Jahrzehnte daneben`;
  return `${gap} Jahrzehnte daneben, anderes Jahrhundert`;
}
