import { describe, expect, test } from "bun:test";
import {
  addDays,
  firstAcceptedDay,
  playableRounds,
  resolvePhoto,
  roundsForDay,
  sortAccepted,
  utcDay,
} from "../src/game/daily";
import type { AcceptedRound } from "../src/game/types";

function round(id: string, acceptedAt: string): AcceptedRound {
  return {
    id,
    dish: `Dish ${id}`,
    decade: 1700,
    year: 1701,
    yearLabel: "1701",
    source: "A source",
    sourceUrl: "https://archive.org/details/x",
    photo: `photos/${id}.jpg`,
    quote: "A quote",
    why: "Why",
    learn: "Learn",
    tooEarly: "Early",
    tooLate: "Late",
    acceptedAt,
  };
}

const pool: AcceptedRound[] = [
  round("a", "2026-11-21T10:00:00.000Z"),
  round("b", "2026-11-22T10:00:00.000Z"),
  round("c", "2026-11-23T10:00:00.000Z"),
  round("d", "2026-11-24T10:00:00.000Z"),
  round("e", "2026-11-25T10:00:00.000Z"),
  round("f", "2026-11-26T10:00:00.000Z"),
  round("g", "2026-11-27T10:00:00.000Z"),
];

describe("roundsForDay", () => {
  test("takes the five newest accepted rounds as of that day, newest first", () => {
    expect(roundsForDay(pool, "2026-11-27").map((r) => r.id)).toEqual([
      "g",
      "f",
      "e",
      "d",
      "c",
    ]);
  });

  test("shows fewer than five while the pool is still young", () => {
    expect(roundsForDay(pool, "2026-11-22").map((r) => r.id)).toEqual([
      "b",
      "a",
    ]);
  });

  test("returns nothing before the first acceptance", () => {
    expect(roundsForDay(pool, "2026-11-20")).toEqual([]);
  });

  test("a later acceptance never changes an earlier day", () => {
    const before = roundsForDay(pool, "2026-11-25").map((r) => r.id);
    const grown = [...pool, round("h", "2026-11-30T10:00:00.000Z")];
    expect(roundsForDay(grown, "2026-11-25").map((r) => r.id)).toEqual(before);
  });

  test("a round accepted after the day's end waits for the next day", () => {
    const late = [...pool, round("z", "2026-11-27T23:59:59.999Z")];
    expect(roundsForDay(late, "2026-11-27")[0]?.id).toBe("z");
    expect(roundsForDay(late, "2026-11-26")[0]?.id).toBe("f");
  });
});

describe("day helpers", () => {
  test("utcDay keys the UTC date, not the local one", () => {
    expect(utcDay(new Date("2026-11-30T23:30:00.000Z"))).toBe("2026-11-30");
  });

  test("addDays walks the calendar across a month boundary", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-01", -1)).toBe("2026-11-30");
  });

  test("firstAcceptedDay is the oldest acceptance day", () => {
    expect(firstAcceptedDay(pool)).toBe("2026-11-21");
    expect(firstAcceptedDay([])).toBeNull();
  });

  test("sortAccepted is newest first and stable on the id", () => {
    const sorted = sortAccepted([
      round("b", "2026-11-22T10:00:00.000Z"),
      round("a", "2026-11-22T10:00:00.000Z"),
      round("c", "2026-11-21T10:00:00.000Z"),
    ]);
    expect(sorted.map((r) => r.id)).toEqual(["a", "b", "c"]);
  });
});

describe("photo resolution", () => {
  test("uses the bundler's asset URL when it has one", () => {
    expect(
      resolvePhoto("photos/a.jpg", { "photos/a.jpg": "/assets/a-1a2b.jpg" }),
    ).toBe("/assets/a-1a2b.jpg");
  });

  test("falls back to the served path for a photo the map lacks", () => {
    expect(resolvePhoto("photos/new.jpg", {})).toBe("/photos/new.jpg");
  });

  test("playableRounds keeps the round and swaps only the photo", () => {
    const [playable] = playableRounds(
      [round("a", "2026-11-21T10:00:00.000Z")],
      { "photos/a.jpg": "/assets/a.jpg" },
    );
    expect(playable?.photo).toBe("/assets/a.jpg");
    expect(playable?.dish).toBe("Dish a");
  });
});
