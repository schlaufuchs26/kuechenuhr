import type { AcceptedRound, RecipeRound } from "./types";

/** The daily target, and the number of accepted rounds a day draws. */
const ROUNDS_PER_DAY = 5;

/** A UTC day key, `YYYY-MM-DD`; the pool's dates are UTC too. */
export function utcDay(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, delta: number): string {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + delta);
  return utcDay(date);
}

/**
 * The rounds a day plays: the newest accepted rounds as of that day's end,
 * newest first. A later acceptance never changes an earlier day, so the
 * archive stays what it was.
 */
export function roundsForDay(
  accepted: AcceptedRound[],
  day: string,
): AcceptedRound[] {
  const endOfDay = `${day}T23:59:59.999Z`;
  return accepted
    .filter((round) => round.acceptedAt <= endOfDay)
    .sort(
      (a, b) =>
        b.acceptedAt.localeCompare(a.acceptedAt) || a.id.localeCompare(b.id),
    )
    .slice(0, ROUNDS_PER_DAY);
}

/** The first day the archive can show, or null while the pool is empty. */
export function firstAcceptedDay(accepted: AcceptedRound[]): string | null {
  if (accepted.length === 0) return null;
  const days = accepted.map((round) => round.acceptedAt.slice(0, 10)).sort();
  return days[0] ?? null;
}

/** Newest first, then by id, so the generated files do not churn. */
export function sortAccepted(accepted: AcceptedRound[]): AcceptedRound[] {
  return [...accepted].sort(
    (a, b) =>
      b.acceptedAt.localeCompare(a.acceptedAt) || a.id.localeCompare(b.id),
  );
}

/** Resolve a pool photo path to the URL the app renders. */
export function resolvePhoto(
  photo: string,
  assets: Record<string, string>,
): string {
  return assets[photo] ?? `/${photo}`;
}

/** The accepted pool as the components want it: asset URLs, not repo paths. */
export function playableRounds(
  accepted: AcceptedRound[],
  assets: Record<string, string>,
): RecipeRound[] {
  return accepted.map((round) => ({
    ...round,
    photo: resolvePhoto(round.photo, assets),
  }));
}
