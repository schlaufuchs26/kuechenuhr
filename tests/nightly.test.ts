import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  expireQueue,
  gateLine,
  parseProposeInput,
  proposeCandidates,
  QUEUE_FULL_MARKER,
  QUEUE_SKIP_THRESHOLD,
  queueStatus,
} from "../src/game/nightly";
import { readPool, writePool } from "../src/game/pool";
import type { CandidateRound, PoolFile } from "../src/game/types";
import { makeCandidate, sourceText } from "./fixtures";

function tempRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "kuechenuhr-nightly-"));
  mkdirSync(join(root, "photos"), { recursive: true });
  writeFileSync(join(root, "photos", "round-1.jpg"), "jpeg bytes");
  return root;
}

function poolFile(root: string, pool: PoolFile = emptyPool()): string {
  const path = join(root, "pool.json");
  writePool(path, pool);
  return path;
}

function emptyPool(): PoolFile {
  return { version: 1, candidates: [], accepted: [], rejected: [] };
}

function queued(id: string, proposedAt: string): CandidateRound {
  return {
    ...makeCandidate({ id }),
    proposedAt,
    gates: [{ name: "shape", ok: true, detail: "all fields present" }],
  };
}

const now = new Date("2026-11-30T12:00:00.000Z");
const textOf = (candidate = makeCandidate()) => sourceText(candidate);

describe("proposeCandidates", () => {
  test("queues a candidate that passes all five gates", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const candidate = makeCandidate();
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [candidate],
      now,
      fetchText: async () => textOf(candidate),
    });

    expect(result.refused).toEqual([]);
    expect(result.queued).toHaveLength(1);
    expect(result.queued[0]?.gates.map((gate) => gate.name)).toEqual([
      "shape",
      "quote-in-source",
      "imprint-year",
      "no-self-date",
      "photo-clean",
    ]);
    expect(result.queued[0]?.gates.every((gate) => gate.ok)).toBe(true);
    expect(result.queued[0]?.proposedAt).toBe(now.toISOString());
    expect(readPool(poolPath).candidates).toHaveLength(1);
  });

  test("fetches one edition once for several candidates", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    let fetches = 0;
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [
        makeCandidate({ id: "one", dish: "One" }),
        makeCandidate({ id: "two", dish: "Two" }),
      ],
      now,
      fetchText: async () => {
        fetches += 1;
        return textOf();
      },
    });
    expect(result.queued).toHaveLength(2);
    expect(fetches).toBe(1);
  });

  test("refuses a quote that is not in the fetched text", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [makeCandidate()],
      now,
      fetchText: async () => "a different edition",
    });
    expect(result.refused[0]?.gate.name).toBe("quote-in-source");
    const pool = readPool(poolPath);
    expect(pool.candidates).toEqual([]);
    expect(pool.rejected[0]?.reason).toBe("gate: quote-in-source");
    expect(pool.rejected[0]?.gate?.ok).toBe(false);
    // The refused photo is a blob nobody will look at again.
    expect(existsSync(join(root, "photos/round-1.jpg"))).toBe(false);
  });

  test("refuses a quote that names its own date", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const candidate = makeCandidate({
      quote: `Printed in 1747, take two fowls or rabbits, cut them into small pieces, and stew them with coriander seeds and rice until the meat is enough.`,
    });
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [candidate],
      now,
      fetchText: async () => sourceText(candidate),
    });
    expect(result.refused[0]?.gate.name).toBe("no-self-date");
  });

  test("refuses an imprint that does not name the year", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const candidate = makeCandidate({
      imprint: "LONDON: Printed for the Author.",
    });
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [candidate],
      now,
      fetchText: async () => sourceText(candidate),
    });
    expect(result.refused[0]?.gate.name).toBe("imprint-year");
  });

  test("refuses a photo the vision check called dirty", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const candidate = makeCandidate({
      visionNote: "DIRTY: a modern fork lies beside the bowl",
    });
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [candidate],
      now,
      fetchText: async () => sourceText(candidate),
    });
    expect(result.refused[0]?.gate.name).toBe("photo-clean");
  });

  test("refuses a fetch that failed instead of queueing unchecked", async () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [makeCandidate()],
      now,
      fetchText: async () => {
        throw new Error("502 Bad Gateway");
      },
    });
    expect(result.refused[0]?.gate.name).toBe("quote-in-source");
    expect(result.refused[0]?.gate.detail).toContain("502 Bad Gateway");
  });

  test("refuses an id or a dish already in the pool", async () => {
    const root = tempRepo();
    const pool: PoolFile = {
      ...emptyPool(),
      accepted: [
        {
          ...makeCandidate({ id: "test-pudding" }),
          acceptedAt: "2026-11-21T10:00:00.000Z",
        },
      ],
    };
    const poolPath = poolFile(root, pool);
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [makeCandidate()],
      now,
      fetchText: async () => textOf(),
    });
    expect(result.refused[0]?.gate.name).toBe("shape");
    expect(result.refused[0]?.gate.detail).toContain("already in the pool");
  });

  test("expires an unjudged candidate before adding the night's", async () => {
    const root = tempRepo();
    const pool: PoolFile = {
      ...emptyPool(),
      candidates: [queued("stale", "2026-11-20T10:00:00.000Z")],
    };
    const poolPath = poolFile(root, pool);
    const result = await proposeCandidates({
      poolPath,
      repoRoot: root,
      input: [],
      now,
    });
    expect(result.expired.map((entry) => entry.id)).toEqual(["stale"]);
    expect(readPool(poolPath).rejected[0]?.reason).toContain("expired");
  });
});

describe("expireQueue", () => {
  test("writes the expiry back to the pool", () => {
    const root = tempRepo();
    const pool: PoolFile = {
      ...emptyPool(),
      candidates: [queued("stale", "2026-11-20T10:00:00.000Z")],
    };
    const poolPath = poolFile(root, pool);
    const expired = expireQueue({ poolPath, repoRoot: root, now });
    expect(expired.map((entry) => entry.id)).toEqual(["stale"]);
    expect(readPool(poolPath).candidates).toEqual([]);
  });

  test("answers empty when nothing is due", () => {
    const root = tempRepo();
    const poolPath = poolFile(root);
    expect(expireQueue({ poolPath, repoRoot: root, now })).toEqual([]);
  });
});

describe("parseProposeInput", () => {
  test("reads the candidates array", () => {
    expect(parseProposeInput({ candidates: [makeCandidate()] })).toHaveLength(
      1,
    );
  });

  test("refuses a shape the nightly run cannot use", () => {
    expect(() => parseProposeInput({})).toThrow("not an array");
    expect(() => parseProposeInput([])).toThrow("not an object");
  });
});

describe("gateLine", () => {
  const fresh = "2026-11-30T10:00:00.000Z";
  const poolWith = (count: number): PoolFile => ({
    ...emptyPool(),
    candidates: Array.from({ length: count }, (_, i) =>
      queued(`candidate-${i}`, fresh),
    ),
  });

  test("ten waiting candidates skip the night", () => {
    const line = gateLine(poolWith(QUEUE_SKIP_THRESHOLD), now);
    expect(line).toContain(QUEUE_FULL_MARKER);
    expect(line).toContain(`${QUEUE_SKIP_THRESHOLD} unjudged candidates`);
  });

  test("one fewer still starts the session", () => {
    const line = gateLine(poolWith(QUEUE_SKIP_THRESHOLD - 1), now);
    expect(line).not.toContain(QUEUE_FULL_MARKER);
    expect(line).toContain("proceeds");
  });

  test("a stale candidate the night would expire does not hold the gate", () => {
    const pool: PoolFile = {
      ...emptyPool(),
      candidates: [
        ...poolWith(QUEUE_SKIP_THRESHOLD - 1).candidates,
        queued("stale", "2026-11-20T10:00:00.000Z"),
      ],
    };
    expect(gateLine(pool, now)).not.toContain(QUEUE_FULL_MARKER);
  });
});

describe("queueStatus", () => {
  test("counts the three sections and ages the oldest candidate", () => {
    const pool: PoolFile = {
      version: 1,
      candidates: [
        queued("a", "2026-11-28T12:00:00.000Z"),
        queued("b", "2026-11-30T12:00:00.000Z"),
      ],
      accepted: [
        {
          ...makeCandidate({ id: "c" }),
          acceptedAt: "2026-11-21T10:00:00.000Z",
        },
      ],
      rejected: [],
    };
    expect(queueStatus(pool, now)).toEqual({
      candidates: 2,
      accepted: 1,
      rejected: 0,
      oldestCandidateDays: 2,
    });
    expect(queueStatus(emptyPool(), now).oldestCandidateDays).toBeNull();
  });
});
