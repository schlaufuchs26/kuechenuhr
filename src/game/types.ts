/**
 * One historical recipe. `decade` is the answer (e.g. 1660 for 1669) and must
 * be the decade the recipe was first printed in; `year` is the exact year of
 * the edition quoted, `yearLabel` what the card shows (an undated print gets
 * "about 1550").
 *
 * `photo` is the asset URL in the running app; in `pool.json` the same field
 * holds the repo path (`photos/round-9.jpg`), and `pool.ts` resolves it through
 * the generated asset map. One dish per round, shot in a single neutral style
 * so the picture cannot date itself (ticket #6395).
 *
 * The two hint fields stay in the pool schema, and the nightly run still
 * proposes and gates them, but the one-guess round no longer shows them
 * (ticket #6473). `tooEarly` names the evidence that the dish is later than a
 * guess placed before the answer, `tooLate` the evidence that it is earlier.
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
  points: number;
}

/**
 * What a gate decides about one candidate. `name` is the gate, `detail` names
 * the evidence (the failing fragment, the fetched length, the vision verdict),
 * so a refused candidate's record says why without the run's transcript.
 */
type GateName =
  | "shape"
  | "quote-in-source"
  | "imprint-year"
  | "no-self-date"
  | "photo-clean";

export interface GateResult {
  name: GateName;
  ok: boolean;
  detail: string;
}

/**
 * The nightly run's proposal, before a person judges it. `textUrl` is the
 * plain-text edition the quote was taken from, `imprint` the verbatim line of
 * that same text showing the edition year, `visionNote` the vision model's
 * answer (it must start with CLEAN or DIRTY).
 */
export interface CandidateInput extends RecipeRound {
  textUrl: string;
  imprint: string;
  visionNote: string;
}

/** A candidate after the gates ran, waiting in the moderation queue. */
export interface CandidateRound extends CandidateInput {
  proposedAt: string;
  gates: GateResult[];
}

/** A judged candidate that may be drawn by the public game. */
export interface AcceptedRound extends RecipeRound {
  acceptedAt: string;
}

/** A refused or rejected proposal, kept so the history says what happened. */
export interface RejectedRound {
  id: string;
  dish: string;
  decade: number;
  year: number;
  source: string;
  sourceUrl: string;
  photo: string;
  quote: string;
  reason: string;
  rejectedAt: string;
  gate?: GateResult;
}

/**
 * The repo's pool file: the moderation queue, the accepted pool the public
 * game draws from, and the record of everything refused. Accepted rounds are
 * newest-first by `acceptedAt` when the file is written.
 */
export interface PoolFile {
  version: 1;
  candidates: CandidateRound[];
  accepted: AcceptedRound[];
  rejected: RejectedRound[];
}

/** The public bundle's copy of the accepted pool (`accepted.json`). */
export interface AcceptedFile {
  version: 1;
  rounds: AcceptedRound[];
}
