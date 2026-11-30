import { describe, expect, test } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  acceptCandidate,
  expireCandidates,
  parsePool,
  readPool,
  rejectCandidate,
  writeDerivedFiles,
  writePool,
} from "../src/game/pool";
import type { AcceptedFile, CandidateRound, PoolFile } from "../src/game/types";
import { makeCandidate } from "./fixtures";

function candidate(id: string, proposedAt: string): CandidateRound {
  return {
    ...makeCandidate({ id }),
    proposedAt,
    gates: [{ name: "shape", ok: true, detail: "all fields present" }],
  };
}

function emptyPool(): PoolFile {
  return { version: 1, candidates: [], accepted: [], rejected: [] };
}

function tempRepo(): string {
  const root = mkdtempSync(join(tmpdir(), "kuechenuhr-pool-"));
  mkdirSync(join(root, "photos"), { recursive: true });
  writeFileSync(join(root, "photos", "round-1.jpg"), "jpeg bytes");
  return root;
}

describe("parsePool", () => {
  test("accepts a version 1 pool with three arrays", () => {
    expect(parsePool(emptyPool()).version).toBe(1);
  });

  test("refuses another version, a missing array and a non-object", () => {
    expect(() => parsePool({ ...emptyPool(), version: 2 })).toThrow("version");
    expect(() => parsePool({ version: 1, candidates: [] })).toThrow(
      "pool.accepted",
    );
    expect(() => parsePool("nope")).toThrow("not an object");
  });
});

describe("readPool and writePool", () => {
  test("round-trip the pool through a file", () => {
    const root = tempRepo();
    const path = join(root, "pool.json");
    const pool = {
      ...emptyPool(),
      candidates: [candidate("a", "2026-11-30T10:00:00.000Z")],
    };
    writePool(path, pool);
    expect(readPool(path)).toEqual(pool);
    expect(readFileSync(path, "utf8").endsWith("}\n")).toBe(true);
  });
});

describe("expireCandidates", () => {
  test("drops a candidate older than three days into the record", () => {
    const pool = {
      ...emptyPool(),
      candidates: [
        candidate("old", "2026-11-20T10:00:00.000Z"),
        candidate("young", "2026-11-29T10:00:00.000Z"),
      ],
    };
    const { pool: next, expired } = expireCandidates(
      pool,
      new Date("2026-11-30T10:00:00.000Z"),
    );
    expect(expired.map((entry) => entry.id)).toEqual(["old"]);
    expect(next.candidates.map((entry) => entry.id)).toEqual(["young"]);
    expect(next.rejected[0]?.reason).toBe("expired: unjudged for 3 days");
    expect(next.rejected[0]?.gate).toBeUndefined();
  });

  test("keeps a candidate that is exactly at the TTL", () => {
    const pool = {
      ...emptyPool(),
      candidates: [candidate("edge", "2026-11-27T10:00:00.000Z")],
    };
    const { expired } = expireCandidates(
      pool,
      new Date("2026-11-30T10:00:00.000Z"),
    );
    expect(expired).toEqual([]);
  });
});

describe("acceptCandidate", () => {
  test("moves the candidate into the accepted pool with a stamp", () => {
    const pool = {
      ...emptyPool(),
      candidates: [candidate("a", "2026-11-30T10:00:00.000Z")],
    };
    const next = acceptCandidate(
      pool,
      "a",
      new Date("2026-11-30T12:00:00.000Z"),
    );
    expect(next.candidates).toEqual([]);
    expect(next.accepted[0]?.id).toBe("a");
    expect(next.accepted[0]?.acceptedAt).toBe("2026-11-30T12:00:00.000Z");
    expect("proposedAt" in (next.accepted[0] ?? {})).toBe(false);
    expect("gates" in (next.accepted[0] ?? {})).toBe(false);
  });

  test("refuses an id that is not queued", () => {
    expect(() => acceptCandidate(emptyPool(), "ghost", new Date())).toThrow(
      "no candidate with id ghost",
    );
  });
});

describe("rejectCandidate", () => {
  test("records the reason and removes the candidate", () => {
    const pool = {
      ...emptyPool(),
      candidates: [candidate("a", "2026-11-30T10:00:00.000Z")],
    };
    const next = rejectCandidate(pool, "a", "photo dates itself", new Date());
    expect(next.candidates).toEqual([]);
    expect(next.rejected[0]?.reason).toBe("photo dates itself");
  });

  test("refuses a blank reason and an unknown id", () => {
    const pool = {
      ...emptyPool(),
      candidates: [candidate("a", "2026-11-30T10:00:00.000Z")],
    };
    expect(() => rejectCandidate(pool, "a", "  ", new Date())).toThrow(
      "reason",
    );
    expect(() => rejectCandidate(pool, "ghost", "x", new Date())).toThrow(
      "no candidate",
    );
  });
});

describe("writeDerivedFiles", () => {
  test("writes the accepted pool newest first and imports its photos", () => {
    const root = tempRepo();
    const pool: PoolFile = {
      ...emptyPool(),
      accepted: [
        {
          ...makeCandidate({ id: "old" }),
          acceptedAt: "2026-11-21T10:00:00.000Z",
        },
        {
          ...makeCandidate({ id: "new" }),
          acceptedAt: "2026-11-28T10:00:00.000Z",
        },
      ],
    };
    writeDerivedFiles(pool, root);

    const accepted = JSON.parse(
      readFileSync(join(root, "src/game/accepted.json"), "utf8"),
    ) as AcceptedFile;
    expect(accepted.rounds.map((round) => round.id)).toEqual(["new", "old"]);
    expect(accepted.rounds[0]?.photo).toBe("photos/round-1.jpg");

    const assets = readFileSync(join(root, "src/game/photoAssets.ts"), "utf8");
    expect(assets).toContain('import photo1 from "../../photos/round-1.jpg";');
    expect(assets).toContain('"photos/round-1.jpg": photo1,');
  });

  test("refuses an accepted round whose photo is missing", () => {
    const root = tempRepo();
    const pool: PoolFile = {
      ...emptyPool(),
      accepted: [
        {
          ...makeCandidate({ id: "a", photo: "photos/round-9.jpg" }),
          acceptedAt: "2026-11-21T10:00:00.000Z",
        },
      ],
    };
    expect(() => writeDerivedFiles(pool, root)).toThrow("round-9.jpg");
    expect(existsSync(join(root, "src/game/accepted.json"))).toBe(true);
  });
});
