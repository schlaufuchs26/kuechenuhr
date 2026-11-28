/** A hint costs points; three per round, each on a different route. */
export type HintKind = "zutaten" | "technik" | "text";

export interface Hint {
  kind: HintKind;
  text: string;
}

/**
 * One historical recipe. `decade` is the answer (e.g. 1660 for 1669) and must
 * be the decade the recipe was first printed in; `year` is the exact year of
 * the edition quoted, `yearLabel` what the card shows (an undated print gets
 * "um 1550").
 */
export interface RecipeRound {
  id: string;
  dish: string;
  decade: number;
  year: number;
  yearLabel: string;
  source: string;
  sourceUrl: string;
  ingredients: string[];
  quote: string;
  why: string;
  learn: string;
  hints: Hint[];
}

export interface RoundResult {
  roundId: string;
  guess: number;
  answer: number;
  hintsOpened: number;
  points: number;
}
