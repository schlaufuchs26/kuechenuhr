import acceptedJson from "./accepted.json";
import { firstAcceptedDay, playableRounds, roundsForDay } from "./daily";
import { PHOTO_URLS } from "./photoAssets";
import type { AcceptedFile, AcceptedRound, RecipeRound } from "./types";

/**
 * The public bundle's only data: the accepted pool. `accepted.json` is
 * generated from `pool.json` by `bun scripts/nightly.ts assets`, so candidates,
 * gate results and refusals never ship (the moderation build reads those from
 * its own server).
 */
const accepted = acceptedJson as AcceptedFile;

const ACCEPTED_ROUNDS: AcceptedRound[] = accepted.rounds;

/** The oldest day the archive can show, null while the pool is empty. */
export const FIRST_ACCEPTED_DAY = firstAcceptedDay(ACCEPTED_ROUNDS);

/** One day's five rounds, newest acceptance first, as the components want them. */
export function roundsFor(day: string): RecipeRound[] {
  return playableRounds(roundsForDay(ACCEPTED_ROUNDS, day), PHOTO_URLS);
}
