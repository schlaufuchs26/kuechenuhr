import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import acceptedFile from "../src/game/accepted.json";
import { sortAccepted } from "../src/game/daily";
import { isGridDecade } from "../src/game/engine";
import { gateNoSelfDate } from "../src/game/gates";
import { readPool } from "../src/game/pool";
import type { AcceptedFile, RecipeRound } from "../src/game/types";

const repoRoot = join(import.meta.dir, "..");
const pool = readPool(join(repoRoot, "src/game/pool.json"));
const rounds: RecipeRound[] = pool.accepted;

describe("the pool data", () => {
  test("accepted.json is the pool's accepted half, newest first", () => {
    expect((acceptedFile as AcceptedFile).rounds).toEqual(
      sortAccepted(pool.accepted),
    );
  });

  test("keeps the eight seeded rounds with unique ids and dishes", () => {
    expect(rounds.length).toBeGreaterThanOrEqual(8);
    expect(new Set(rounds.map((round) => round.id)).size).toBe(rounds.length);
    expect(new Set(rounds.map((round) => round.dish)).size).toBe(rounds.length);
  });

  test("puts every answer on the grid", () => {
    for (const round of rounds) {
      expect(isGridDecade(round.decade)).toBe(true);
    }
  });

  test("keeps the exact year inside its decade, unless the print is undated", () => {
    for (const round of rounds) {
      if (round.yearLabel.startsWith("about")) continue;
      expect(round.year).toBeGreaterThanOrEqual(round.decade);
      expect(round.year).toBeLessThanOrEqual(round.decade + 9);
    }
  });

  test("gives every round one hint per direction, both pointing the way", () => {
    for (const round of rounds) {
      expect(round.tooEarly.length).toBeGreaterThan(60);
      expect(round.tooLate.length).toBeGreaterThan(60);
      expect(round.tooEarly).not.toBe(round.tooLate);
    }
  });

  test("shows a photo per round, and the file is in the repo", () => {
    const photos = rounds.map((round) => round.photo);
    expect(new Set(photos).size).toBe(rounds.length);
    for (const round of rounds) {
      expect(existsSync(join(repoRoot, round.photo))).toBe(true);
      // The asset URL sits in plain sight, so the file name must not name the
      // dish or the answer.
      const url = round.photo.toLowerCase();
      expect(url).not.toContain(round.id);
      expect(url).not.toContain(String(round.year));
      expect(url).not.toContain(String(round.decade));
    }
  });

  test("never lets the quote name its own date", () => {
    for (const round of rounds) {
      expect(
        gateNoSelfDate(round.quote, round.year, round.decade).ok,
        round.id,
      ).toBe(true);
    }
  });

  test("carries a source and a lesson for every round", () => {
    for (const round of rounds) {
      expect(round.source.length).toBeGreaterThan(10);
      expect(round.sourceUrl.startsWith("https://")).toBe(true);
      expect(round.why.length).toBeGreaterThan(80);
      expect(round.learn.length).toBeGreaterThan(80);
      expect(round.quote.length).toBeGreaterThan(120);
    }
  });

  test("queues only gated candidates and records a reason for every refusal", () => {
    for (const candidate of pool.candidates) {
      expect(candidate.gates.length).toBeGreaterThanOrEqual(4);
      expect(candidate.gates.every((gate) => gate.ok)).toBe(true);
    }
    for (const rejected of pool.rejected) {
      expect(rejected.reason.length).toBeGreaterThan(0);
    }
  });
});
