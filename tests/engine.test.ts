import { describe, expect, test } from "bun:test";
import {
  centuryLabel,
  DECADES,
  decadeCellLabel,
  decadeLabel,
  gapInDecades,
  gapVerdict,
  HINT_COST,
  isGridDecade,
  maxPoints,
  ROUND_VALUE,
  roundPoints,
  scoreForGap,
  totalPoints,
  verdict,
} from "../src/game/engine";
import type { RoundResult } from "../src/game/types";

describe("gapInDecades", () => {
  test("counts decades, not years", () => {
    expect(gapInDecades(1740, 1740)).toBe(0);
    expect(gapInDecades(1740, 1750)).toBe(1);
    expect(gapInDecades(1740, 1790)).toBe(5);
  });

  test("ignores the direction of the guess", () => {
    expect(gapInDecades(1600, 1700)).toBe(gapInDecades(1700, 1600));
  });

  test("tolerates a non-decade input without flipping a step", () => {
    expect(gapInDecades(1744, 1740)).toBe(0);
    expect(gapInDecades(1746, 1740)).toBe(1);
  });
});

describe("scoreForGap", () => {
  test("pays the full round for an exact hit", () => {
    expect(scoreForGap(0)).toBe(ROUND_VALUE);
  });

  test("pays nothing for a wrong century", () => {
    expect(scoreForGap(11)).toBe(0);
    expect(scoreForGap(40)).toBe(0);
  });

  test("never pays more for a farther guess", () => {
    let previous = scoreForGap(0);
    for (let gap = 1; gap <= 40; gap++) {
      const score = scoreForGap(gap);
      expect(score).toBeLessThanOrEqual(previous);
      previous = score;
    }
  });

  test("a one-decade miss still pays most of the round", () => {
    expect(scoreForGap(1)).toBeGreaterThan(scoreForGap(3));
    expect(scoreForGap(1)).toBeGreaterThanOrEqual(800);
  });
});

describe("roundPoints", () => {
  test("subtracts every opened hint", () => {
    expect(roundPoints(1660, 1660, 0)).toBe(ROUND_VALUE);
    expect(roundPoints(1660, 1660, 1)).toBe(ROUND_VALUE - HINT_COST);
    expect(roundPoints(1660, 1660, 3)).toBe(ROUND_VALUE - 3 * HINT_COST);
  });

  test("never goes below zero, even with every hint and a far guess", () => {
    expect(roundPoints(1500, 1910, 3)).toBe(0);
  });

  test("hints are worth less than the round they spoil", () => {
    expect(3 * HINT_COST).toBeLessThan(ROUND_VALUE);
  });
});

describe("totals and verdict", () => {
  const results: RoundResult[] = [
    { roundId: "a", guess: 1660, answer: 1660, hintsOpened: 0, points: 1000 },
    { roundId: "b", guess: 1740, answer: 1790, hintsOpened: 1, points: 80 },
  ];

  test("sums the rounds", () => {
    expect(totalPoints(results)).toBe(1080);
    expect(totalPoints([])).toBe(0);
  });

  test("the maximum is the round value times the number of rounds", () => {
    expect(maxPoints(8)).toBe(8 * ROUND_VALUE);
  });

  test("the best verdict needs a near-perfect run", () => {
    expect(verdict(maxPoints(8), maxPoints(8)).label).toBe(
      "Küchenhistoriker:in",
    );
    expect(verdict(0, maxPoints(8)).label).toBe("Zeitreisende:r ohne Kalender");
    expect(verdict(4000, maxPoints(8)).label).toBe("Solide Datierung");
    expect(verdict(5600, maxPoints(8)).label).toBe("Archivfuchs");
    expect(verdict(2400, maxPoints(8)).label).toBe(
      "Noch im selben Jahrhundert",
    );
    expect(verdict(100, 0).label).toBe("Zeitreisende:r ohne Kalender");
  });
});

describe("labels and grid", () => {
  test("a decade label names both end years", () => {
    expect(decadeLabel(1660)).toBe("1660–1669");
  });

  test("a cell shows the decade inside the century", () => {
    expect(decadeCellLabel(1500)).toBe("00");
    expect(decadeCellLabel(1910)).toBe("10");
  });

  test("centuries count the German way: 1500 starts the 16th", () => {
    expect(centuryLabel(1500)).toBe("16. Jh.");
    expect(centuryLabel(1900)).toBe("20. Jh.");
  });

  test("describes the distance in words", () => {
    expect(gapVerdict(0)).toBe("genau getroffen");
    expect(gapVerdict(1)).toBe("ein Jahrzehnt daneben");
    expect(gapVerdict(4)).toBe("4 Jahrzehnte daneben");
    expect(gapVerdict(14)).toContain("anderes Jahrhundert");
  });

  test("the grid runs from 1500 to 1910 in decades", () => {
    expect(DECADES[0]).toBe(1500);
    expect(DECADES[DECADES.length - 1]).toBe(1910);
    expect(DECADES).toHaveLength(42);
    expect(isGridDecade(1660)).toBe(true);
    expect(isGridDecade(1490)).toBe(false);
    expect(isGridDecade(1990)).toBe(false);
  });
});
