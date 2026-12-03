import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { sortAccepted } from "./daily";
import type {
  AcceptedFile,
  AcceptedRound,
  CandidateRound,
  PoolFile,
  RejectedRound,
} from "./types";

/** An unjudged candidate older than this drops out of the queue. */
const CANDIDATE_TTL_DAYS = 3;

export const POOL_PATH = "src/game/pool.json";
const ACCEPTED_PATH = "src/game/accepted.json";
const ASSETS_PATH = "src/game/photoAssets.ts";

export function parsePool(raw: unknown): PoolFile {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("pool is not an object");
  }
  const pool = raw as Partial<PoolFile>;
  if (pool.version !== 1) throw new Error("pool version is not 1");
  for (const key of ["candidates", "accepted", "rejected"] as const) {
    if (!Array.isArray(pool[key]))
      throw new Error(`pool.${key} is not an array`);
  }
  return pool as PoolFile;
}

export function readPool(path: string): PoolFile {
  return parsePool(JSON.parse(readFileSync(path, "utf8")));
}

/** Write the whole file or nothing: a temp file next to it, then a rename. */
function writeJson(path: string, value: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, path);
}

export function writePool(path: string, pool: PoolFile): void {
  writeJson(path, pool);
}

export interface ExpiryResult {
  pool: PoolFile;
  expired: RejectedRound[];
}

/**
 * A candidate nobody judged within the TTL drops out instead of piling up.
 * It is kept in `rejected`, so the record still says it expired unjudged.
 */
export function expireCandidates(
  pool: PoolFile,
  now: Date,
  ttlDays: number = CANDIDATE_TTL_DAYS,
): ExpiryResult {
  const cutoff = new Date(now.getTime() - ttlDays * 24 * 60 * 60 * 1000);
  const cutoffIso = cutoff.toISOString();
  const expired: RejectedRound[] = [];
  const candidates: CandidateRound[] = [];
  for (const candidate of pool.candidates) {
    if (candidate.proposedAt < cutoffIso) {
      expired.push({
        id: candidate.id,
        dish: candidate.dish,
        decade: candidate.decade,
        year: candidate.year,
        source: candidate.source,
        sourceUrl: candidate.sourceUrl,
        photo: candidate.photo,
        quote: candidate.quote,
        reason: `expired: unjudged for ${ttlDays} days`,
        rejectedAt: now.toISOString(),
      });
    } else {
      candidates.push(candidate);
    }
  }
  return {
    pool: { ...pool, candidates, rejected: [...expired, ...pool.rejected] },
    expired,
  };
}

/** Accept a queued candidate: it joins the pool the public game draws from. */
export function acceptCandidate(
  pool: PoolFile,
  id: string,
  now: Date,
): PoolFile {
  const candidate = pool.candidates.find((entry) => entry.id === id);
  if (!candidate) throw new Error(`no candidate with id ${id}`);
  // The accepted round is what the public game plays: the gate-only fields
  // (the plain text URL, the imprint line, the vision note) must not travel
  // with it, or the shipped bundle would carry candidate data.
  const {
    proposedAt: _proposedAt,
    gates: _gates,
    textUrl: _textUrl,
    imprint: _imprint,
    visionNote: _visionNote,
    ...round
  } = candidate;
  const accepted: AcceptedRound = { ...round, acceptedAt: now.toISOString() };
  return {
    ...pool,
    candidates: pool.candidates.filter((entry) => entry.id !== id),
    accepted: [accepted, ...pool.accepted],
  };
}

/** Reject a queued candidate with a reason a later reader can act on. */
export function rejectCandidate(
  pool: PoolFile,
  id: string,
  reason: string,
  now: Date,
): PoolFile {
  const candidate = pool.candidates.find((entry) => entry.id === id);
  if (!candidate) throw new Error(`no candidate with id ${id}`);
  const trimmed = reason.trim();
  if (!trimmed) throw new Error("a rejection needs a reason");
  const rejected: RejectedRound = {
    id: candidate.id,
    dish: candidate.dish,
    decade: candidate.decade,
    year: candidate.year,
    source: candidate.source,
    sourceUrl: candidate.sourceUrl,
    photo: candidate.photo,
    quote: candidate.quote,
    reason: trimmed,
    rejectedAt: now.toISOString(),
  };
  return {
    ...pool,
    candidates: pool.candidates.filter((entry) => entry.id !== id),
    rejected: [rejected, ...pool.rejected],
  };
}

/**
 * The public bundle carries only the accepted pool, never a candidate or a
 * refusal: `accepted.json` is what App imports, so a pending answer cannot
 * leak into a shipped build. `photoAssets.ts` imports every accepted photo,
 * which is what makes the bundler emit it.
 */
export function writeDerivedFiles(pool: PoolFile, repoRoot: string): void {
  const accepted = sortAccepted(pool.accepted);
  const acceptedFile: AcceptedFile = { version: 1, rounds: accepted };
  writeJson(join(repoRoot, ACCEPTED_PATH), acceptedFile);

  // Natural order, so round-2 comes before round-10: a plain lexicographic
  // sort writes imports the import sorter then flags as unsorted.
  const photos = [...new Set(accepted.map((round) => round.photo))].sort(
    (a, b) => a.localeCompare(b, "en", { numeric: true }),
  );
  const missing = photos.filter((photo) => !existsSync(join(repoRoot, photo)));
  if (missing.length > 0) {
    throw new Error(
      `accepted photo missing from the repo: ${missing.join(", ")}`,
    );
  }
  const imports = photos
    .map((photo, i) => `import photo${i + 1} from "../../${photo}";`)
    .join("\n");
  const entries = photos
    .map((photo, i) => `  "${photo}": photo${i + 1},`)
    .join("\n");
  const source = `/**
 * Generated by \`bun scripts/nightly.ts assets\` from the accepted pool; do not
 * edit by hand. Every accepted photo is imported so the bundler emits it.
 */
${imports}

export const PHOTO_URLS: Record<string, string> = {
${entries}
};
`;
  writeFileSync(join(repoRoot, ASSETS_PATH), source);
}
