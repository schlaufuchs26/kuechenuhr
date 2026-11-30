import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readPool, writePool } from "../src/game/pool";
import type { CandidateRound, PoolFile } from "../src/game/types";
import { acceptRound, getPool, rejectRound } from "../src/server/poolApi";
import { makeCandidate } from "./fixtures";

const now = new Date("2026-11-30T12:00:00.000Z");

function candidate(id = "test-pudding"): CandidateRound {
  return {
    ...makeCandidate({ id }),
    proposedAt: "2026-11-30T10:00:00.000Z",
    gates: [{ name: "shape", ok: true, detail: "all fields present" }],
  };
}

function setup(pool?: PoolFile): {
  root: string;
  options: {
    poolPath: string;
    repoRoot: string;
    generate: boolean;
    now: () => Date;
  };
} {
  const root = mkdtempSync(join(tmpdir(), "kuechenuhr-api-"));
  mkdirSync(join(root, "photos"), { recursive: true });
  writeFileSync(join(root, "photos/round-1.jpg"), "jpeg bytes");
  const poolPath = join(root, "pool.json");
  writePool(
    poolPath,
    pool ?? {
      version: 1,
      candidates: [candidate()],
      accepted: [],
      rejected: [],
    },
  );
  return {
    root,
    options: { poolPath, repoRoot: root, generate: false, now: () => now },
  };
}

describe("getPool", () => {
  test("answers the pool file", () => {
    const { options } = setup();
    const answer = getPool(options);
    expect(answer.status).toBe(200);
    expect((answer.body as PoolFile).candidates[0]?.id).toBe("test-pudding");
  });

  test("answers 500 with the reason when the file is broken", () => {
    const root = mkdtempSync(join(tmpdir(), "kuechenuhr-api-bad-"));
    const answer = getPool({
      poolPath: join(root, "missing.json"),
      repoRoot: root,
      generate: false,
    });
    expect(answer.status).toBe(500);
  });
});

describe("acceptRound", () => {
  test("moves the candidate into the accepted pool", () => {
    const { root, options } = setup();
    const answer = acceptRound(options, { id: "test-pudding" });
    expect(answer.status).toBe(200);
    const pool = readPool(options.poolPath);
    expect(pool.candidates).toEqual([]);
    expect(pool.accepted[0]?.id).toBe("test-pudding");
    expect(pool.accepted[0]?.acceptedAt).toBe(now.toISOString());
    // Generation is off for a test pool: no derived files in the temp repo.
    expect(existsSync(join(root, "src/game/accepted.json"))).toBe(false);
  });

  test("regenerates the public bundle's files when asked", () => {
    const { root, options } = setup();
    const answer = acceptRound(
      { ...options, generate: true },
      { id: "test-pudding" },
    );
    expect(answer.status).toBe(200);
    expect(existsSync(join(root, "src/game/accepted.json"))).toBe(true);
    expect(existsSync(join(root, "src/game/photoAssets.ts"))).toBe(true);
  });

  test("refuses a body without an id", () => {
    const { options } = setup();
    expect(acceptRound(options, {}).status).toBe(400);
    expect(acceptRound(options, null).status).toBe(400);
  });

  test("answers 404 for an id that is not queued", () => {
    const { options } = setup();
    expect(acceptRound(options, { id: "ghost" }).status).toBe(404);
  });
});

describe("rejectRound", () => {
  test("records the reason", () => {
    const { options } = setup();
    const answer = rejectRound(options, {
      id: "test-pudding",
      reason: "wrong decade",
    });
    expect(answer.status).toBe(200);
    const pool = readPool(options.poolPath);
    expect(pool.rejected[0]?.reason).toBe("wrong decade");
    expect(pool.candidates).toEqual([]);
  });

  test("needs a non-empty reason", () => {
    const { options } = setup();
    expect(rejectRound(options, { id: "test-pudding" }).status).toBe(400);
    expect(
      rejectRound(options, { id: "test-pudding", reason: "   " }).status,
    ).toBe(400);
  });

  test("answers 404 for an id that is not queued", () => {
    const { options } = setup();
    expect(rejectRound(options, { id: "ghost", reason: "x" }).status).toBe(404);
  });
});
