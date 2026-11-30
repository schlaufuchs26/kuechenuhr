import {
  acceptCandidate,
  readPool,
  rejectCandidate,
  writeDerivedFiles,
  writePool,
} from "../game/pool";
import type { PoolFile } from "../game/types";

/**
 * The dev server's pool endpoints, kept out of the server module so tests can
 * call them without an HTML bundle or a socket. Accept and reject write
 * `pool.json` first; the public bundle's derived files follow unless the
 * caller turned generation off (the browser test runs against a temp pool).
 */
export interface ApiOptions {
  poolPath: string;
  repoRoot: string;
  generate: boolean;
  now?: () => Date;
}

export interface ApiAnswer {
  status: number;
  body: unknown;
}

function failure(error: unknown): ApiAnswer {
  return {
    status: 500,
    body: { error: error instanceof Error ? error.message : String(error) },
  };
}

function idOf(body: unknown): string | null {
  if (typeof body !== "object" || body === null) return null;
  const id = (body as { id?: unknown }).id;
  return typeof id === "string" && id.trim() ? id : null;
}

export function getPool(options: ApiOptions): ApiAnswer {
  try {
    return { status: 200, body: readPool(options.poolPath) };
  } catch (error) {
    return failure(error);
  }
}

export function acceptRound(options: ApiOptions, body: unknown): ApiAnswer {
  const id = idOf(body);
  if (!id) return { status: 400, body: { error: "body needs a string id" } };
  try {
    const pool = readPool(options.poolPath);
    if (!pool.candidates.some((entry) => entry.id === id)) {
      return { status: 404, body: { error: `no candidate with id ${id}` } };
    }
    const now = options.now ? options.now() : new Date();
    const next: PoolFile = acceptCandidate(pool, id, now);
    writePool(options.poolPath, next);
    if (options.generate) writeDerivedFiles(next, options.repoRoot);
    return {
      status: 200,
      body: {
        ok: true,
        id,
        candidates: next.candidates.length,
        accepted: next.accepted.length,
      },
    };
  } catch (error) {
    return failure(error);
  }
}

export function rejectRound(options: ApiOptions, body: unknown): ApiAnswer {
  const id = idOf(body);
  if (!id) return { status: 400, body: { error: "body needs a string id" } };
  const reason =
    typeof body === "object" && body !== null
      ? (body as { reason?: unknown }).reason
      : undefined;
  if (typeof reason !== "string" || !reason.trim()) {
    return { status: 400, body: { error: "body needs a non-empty reason" } };
  }
  try {
    const pool = readPool(options.poolPath);
    if (!pool.candidates.some((entry) => entry.id === id)) {
      return { status: 404, body: { error: `no candidate with id ${id}` } };
    }
    const now = options.now ? options.now() : new Date();
    const next: PoolFile = rejectCandidate(pool, id, reason, now);
    writePool(options.poolPath, next);
    if (options.generate) writeDerivedFiles(next, options.repoRoot);
    return {
      status: 200,
      body: {
        ok: true,
        id,
        candidates: next.candidates.length,
        rejected: next.rejected.length,
      },
    };
  } catch (error) {
    return failure(error);
  }
}
