/**
 * One historical recipe. `decade` is the answer (e.g. 1660 for 1669) and must
 * be the decade the recipe was first printed in; `year` is the exact year of
 * the edition quoted, `yearLabel` what the card shows (an undated print gets
 * "about 1550").
 *
 * `photo` is a repo-local asset next to the quote: one dish per round, shot in
 * a single neutral style so the picture cannot date itself (ticket #6395).
 *
 * The two hints answer a wrong guess: `tooEarly` names the evidence that the
 * dish is later than a guess placed before the answer, `tooLate` the evidence
 * that it is earlier. Neither names the answer's year or decade.
 */
export interface RecipeRound {
  id: string;
  dish: string;
  decade: number;
  year: number;
  yearLabel: string;
  source: string;
  sourceUrl: string;
  photo: string;
  quote: string;
  why: string;
  learn: string;
  tooEarly: string;
  tooLate: string;
}

export interface RoundResult {
  roundId: string;
  guess: number;
  answer: number;
  hintsShown: number;
  points: number;
}
