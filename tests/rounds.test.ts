import { describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { isGridDecade } from "../src/game/engine";
import { ROUNDS } from "../src/game/rounds";

describe("the round data", () => {
  test("has eight rounds with unique ids", () => {
    expect(ROUNDS).toHaveLength(8);
    expect(new Set(ROUNDS.map((r) => r.id)).size).toBe(ROUNDS.length);
  });

  test("puts every answer on the grid", () => {
    for (const round of ROUNDS) {
      expect(isGridDecade(round.decade)).toBe(true);
    }
  });

  test("keeps the exact year inside its decade, unless the print is undated", () => {
    for (const round of ROUNDS) {
      if (round.yearLabel.startsWith("about")) continue;
      expect(round.year).toBeGreaterThanOrEqual(round.decade);
      expect(round.year).toBeLessThanOrEqual(round.decade + 9);
    }
  });

  test("never uses the same decade twice", () => {
    expect(new Set(ROUNDS.map((r) => r.decade)).size).toBe(ROUNDS.length);
  });

  test("gives every round one hint per direction, both pointing the way", () => {
    for (const round of ROUNDS) {
      expect(round.tooEarly.length).toBeGreaterThan(60);
      expect(round.tooLate.length).toBeGreaterThan(60);
      expect(round.tooEarly).not.toBe(round.tooLate);
    }
  });

  test("shows a photo per round, and the file is in the repo", () => {
    const photos = ROUNDS.map((round) => round.photo);
    expect(new Set(photos).size).toBe(ROUNDS.length);
    for (const round of ROUNDS) {
      expect(existsSync(round.photo)).toBe(true);
      // The asset URL sits in plain sight, so the file name must not name the
      // dish or the answer.
      const url = round.photo.toLowerCase();
      expect(url).not.toContain(round.id);
      expect(url).not.toContain(String(round.year));
      expect(url).not.toContain(String(round.decade));
    }
  });

  test("never lets the quote or its hint name the answer", () => {
    for (const round of ROUNDS) {
      const shown = [round.quote, round.tooEarly, round.tooLate].join(" ");
      expect(shown).not.toContain(String(round.year));
      expect(shown).not.toContain(String(round.decade));
      expect(shown).not.toContain(String(round.decade + 9));
      expect(shown.toLowerCase()).not.toContain("jahrhundert");
    }
  });

  test("carries a source and a lesson for every round", () => {
    for (const round of ROUNDS) {
      expect(round.source.length).toBeGreaterThan(10);
      expect(round.sourceUrl.startsWith("https://")).toBe(true);
      expect(round.why.length).toBeGreaterThan(80);
      expect(round.learn.length).toBeGreaterThan(80);
      expect(round.quote.length).toBeGreaterThan(120);
    }
  });

  test("spans at least four centuries", () => {
    const centuries = new Set(ROUNDS.map((r) => Math.floor(r.decade / 100)));
    expect(centuries.size).toBeGreaterThanOrEqual(4);
  });
});
