import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { sortAccepted } from "./daily";
import {
  gateImprintYear,
  gateNoSelfDate,
  gatePhotoClean,
  gateQuoteInSource,
  gateShape,
} from "./gates";
import {
  expireCandidates,
  readPool,
  writeDerivedFiles,
  writePool,
} from "./pool";
import type {
  CandidateInput,
  CandidateRound,
  GateResult,
  PoolFile,
  RejectedRound,
} from "./types";

/** Fetch a cited edition's plain text; injectable so tests stay offline. */
export type FetchText = (url: string) => Promise<string>;

const defaultFetchText: FetchText = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`GET ${url} answered ${response.status}`);
  }
  return response.text();
};

export function parseProposeInput(raw: unknown): CandidateInput[] {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("input is not an object");
  }
  const candidates = (raw as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates)) {
    throw new Error("input.candidates is not an array");
  }
  return candidates as CandidateInput[];
}

interface Refusal {
  id: string;
  dish: string;
  gate: GateResult;
  record: RejectedRound;
}

export interface ProposeResult {
  queued: CandidateRound[];
  refused: Refusal[];
  expired: RejectedRound[];
  pool: PoolFile;
}

function rejection(
  candidate: CandidateInput,
  gate: GateResult,
  now: Date,
): RejectedRound {
  return {
    id: String(candidate.id ?? ""),
    dish: String(candidate.dish ?? ""),
    decade: Number(candidate.decade ?? 0),
    year: Number(candidate.year ?? 0),
    source: String(candidate.source ?? ""),
    sourceUrl: String(candidate.sourceUrl ?? ""),
    photo: String(candidate.photo ?? ""),
    quote: String(candidate.quote ?? ""),
    reason: `gate: ${gate.name}`,
    rejectedAt: now.toISOString(),
    gate,
  };
}

/**
 * The nightly proposal. Every candidate runs the gates before a person sees
 * it; one that fails any gate is recorded with that gate instead of queued.
 * The fetched text is cached per URL, so five candidates from one edition cost
 * one download.
 */
export async function proposeCandidates(options: {
  poolPath: string;
  repoRoot: string;
  input: CandidateInput[];
  now?: Date;
  fetchText?: FetchText;
  ttlDays?: number;
}): Promise<ProposeResult> {
  const now = options.now ?? new Date();
  const fetchText = options.fetchText ?? defaultFetchText;
  const pool = readPool(options.poolPath);
  const expiry = expireCandidates(pool, now, options.ttlDays);
  const next: PoolFile = expiry.pool;
  const queued: CandidateRound[] = [];
  const refused: Refusal[] = [];
  const fetched = new Map<string, { text?: string; error?: string }>();
  const knownIds = new Set(
    [...next.candidates, ...next.accepted, ...next.rejected].map(
      (entry) => entry.id,
    ),
  );
  const knownDishes = new Set(
    [...next.candidates, ...next.accepted].map((entry) =>
      entry.dish.toLowerCase(),
    ),
  );

  for (const candidate of options.input) {
    const gates: GateResult[] = [];
    const shape = gateShape(candidate);
    if (knownIds.has(candidate.id)) {
      shape.ok = false;
      shape.detail = `id ${candidate.id} is already in the pool`;
    } else if (knownDishes.has(candidate.dish.toLowerCase())) {
      shape.ok = false;
      shape.detail = `dish ${candidate.dish} is already in the pool`;
    }
    gates.push(shape);

    if (shape.ok) {
      let source = fetched.get(candidate.textUrl);
      if (!source) {
        try {
          source = { text: await fetchText(candidate.textUrl) };
        } catch (error) {
          source = {
            error: error instanceof Error ? error.message : String(error),
          };
        }
        fetched.set(candidate.textUrl, source);
      }
      if (source.text === undefined) {
        const detail = `fetch failed: ${source.error ?? "unknown error"}`;
        gates.push({ name: "quote-in-source", ok: false, detail });
        gates.push({ name: "imprint-year", ok: false, detail });
      } else {
        gates.push(gateQuoteInSource(candidate.quote, source.text));
        gates.push(
          gateImprintYear(candidate.imprint, candidate.year, source.text),
        );
      }
      gates.push(
        gateNoSelfDate(candidate.quote, candidate.year, candidate.decade),
      );
      gates.push(
        gatePhotoClean(
          candidate.visionNote,
          existsSync(join(options.repoRoot, candidate.photo)),
        ),
      );
    }

    const failed = gates.find((gate) => !gate.ok);
    if (failed) {
      const record = rejection(candidate, failed, now);
      refused.push({
        id: candidate.id,
        dish: candidate.dish,
        gate: failed,
        record,
      });
      next.rejected = [record, ...next.rejected];
      continue;
    }
    const round: CandidateRound = {
      ...candidate,
      proposedAt: now.toISOString(),
      gates,
    };
    queued.push(round);
    next.candidates.push(round);
    knownIds.add(round.id);
    knownDishes.add(round.dish.toLowerCase());
  }

  next.accepted = sortAccepted(next.accepted);
  writePool(options.poolPath, next);
  writeDerivedFiles(next, options.repoRoot);
  removeUnusedPhotos(next, options.repoRoot, refused);
  return { queued, refused, expired: expiry.expired, pool: next };
}

/**
 * A refused photo is a git blob nobody will look at again; remove it once no
 * pool entry points at it. (The record keeps the path, not the bytes.)
 */
function removeUnusedPhotos(
  pool: PoolFile,
  repoRoot: string,
  refused: Refusal[],
): void {
  const used = new Set(
    [...pool.candidates, ...pool.accepted].map((entry) => entry.photo),
  );
  for (const { record } of refused) {
    if (!record.photo || used.has(record.photo)) continue;
    const path = join(repoRoot, record.photo);
    if (existsSync(path)) unlinkSync(path);
  }
}

/** Drop unjudged candidates past the TTL, writing the pool back. */
export function expireQueue(options: {
  poolPath: string;
  repoRoot: string;
  now?: Date;
  ttlDays?: number;
}): RejectedRound[] {
  const pool = readPool(options.poolPath);
  const { pool: next, expired } = expireCandidates(
    pool,
    options.now ?? new Date(),
    options.ttlDays,
  );
  if (expired.length > 0) {
    writePool(options.poolPath, next);
    writeDerivedFiles(next, options.repoRoot);
  }
  return expired;
}

export interface QueueStatus {
  candidates: number;
  accepted: number;
  rejected: number;
  oldestCandidateDays: number | null;
}

/**
 * The unjudged candidates that make the nightly run skip (ticket #6566): with
 * ten or more waiting, a night of five more only deepens the queue.
 */
export const QUEUE_SKIP_THRESHOLD = 10;

/** The marker the cron job's `skip_if` matches; only a skip prints it. */
export const QUEUE_FULL_MARKER = "SKIP: QUEUE FULL";

/**
 * The nightly gate's one line (ticket #6566), printed by
 * `scripts/nightly.ts gate` as the cron job's command. The run's own expiry
 * is applied in memory first, so a stale candidate the night would drop does
 * not hold the gate shut; nothing is written, the session still expires the
 * pool itself. Ten or more waiting prints the skip marker, which the job's
 * `skip_if` turns into no session at all; a shorter queue prints its count and
 * the session starts.
 */
export function gateLine(pool: PoolFile, now: Date = new Date()): string {
  const waiting = expireCandidates(pool, now).pool.candidates.length;
  if (waiting >= QUEUE_SKIP_THRESHOLD) {
    return (
      `${QUEUE_FULL_MARKER}: ${waiting} unjudged candidates wait ` +
      `(threshold ${QUEUE_SKIP_THRESHOLD}); tonight's run is skipped.`
    );
  }
  return (
    `queue: ${waiting} unjudged candidate(s) wait ` +
    `(threshold ${QUEUE_SKIP_THRESHOLD}); tonight's run proceeds.`
  );
}

export function queueStatus(
  pool: PoolFile,
  now: Date = new Date(),
): QueueStatus {
  const oldest = pool.candidates
    .map((candidate) => candidate.proposedAt)
    .sort()[0];
  const age = oldest
    ? (now.getTime() - new Date(oldest).getTime()) / (24 * 60 * 60 * 1000)
    : null;
  return {
    candidates: pool.candidates.length,
    accepted: pool.accepted.length,
    rejected: pool.rejected.length,
    oldestCandidateDays: age === null ? null : Math.floor(age),
  };
}
