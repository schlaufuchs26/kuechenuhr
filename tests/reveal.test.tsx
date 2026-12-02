import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { Reveal } from "../src/components/Reveal";
import type { RoundResult } from "../src/game/types";
import { makeCandidate } from "./fixtures";

const round = makeCandidate();
/** One decade off, so the reveal pays 850 of its 1000 and the climb is visible. */
const result: RoundResult = {
  roundId: round.id,
  guess: round.decade - 10,
  answer: round.decade,
  points: 850,
};

type Frame = { id: number; callback: FrameRequestCallback };

const realRequestAnimationFrame = globalThis.requestAnimationFrame;
const realCancelAnimationFrame = globalThis.cancelAnimationFrame;
const realNow = performance.now;

let frames: Frame[] = [];
let cancelled: number[] = [];
let clock = 0;
let nextFrameId = 1;

beforeEach(() => {
  frames = [];
  cancelled = [];
  clock = 0;
  nextFrameId = 1;
  // The animation is driven by hand: one queued frame at a time, with the
  // clock the component reads from `performance.now`.
  globalThis.requestAnimationFrame = ((callback: FrameRequestCallback) => {
    const id = nextFrameId++;
    frames.push({ id, callback });
    return id;
  }) as typeof requestAnimationFrame;
  globalThis.cancelAnimationFrame = ((id: number) => {
    cancelled.push(id);
    frames = frames.filter((frame) => frame.id !== id);
  }) as typeof cancelAnimationFrame;
  performance.now = () => clock;
});

afterEach(() => {
  globalThis.requestAnimationFrame = realRequestAnimationFrame;
  globalThis.cancelAnimationFrame = realCancelAnimationFrame;
  performance.now = realNow;
});

function pointsText(): string {
  return document.querySelector(".points")?.textContent ?? "";
}

/** Runs the one pending frame as if `ms` had passed since the reveal. */
function runFrame(ms: number) {
  const next = frames.shift();
  if (!next) throw new Error("no animation frame was scheduled");
  clock = ms;
  act(() => next.callback(ms));
}

describe("Reveal", () => {
  test("the score climbs from zero to its points and names its maximum", () => {
    render(<Reveal round={round} result={result} animate />);

    expect(pointsText()).toContain("0 points");
    expect(pointsText()).toContain("of 1000");
    expect(frames).toHaveLength(1);

    runFrame(0);
    expect(pointsText()).toContain("0 points");
    expect(frames).toHaveLength(1);

    runFrame(350);
    expect(pointsText()).toContain("744 points");

    runFrame(700);
    expect(pointsText()).toContain("850 points");
    expect(pointsText()).toContain("of 1000");
    // The climb is over: no frame is queued any more.
    expect(frames).toHaveLength(0);
  });

  test("leaving the reveal cancels the frame that is still pending", () => {
    const { unmount } = render(
      <Reveal round={round} result={result} animate />,
    );
    const pending = frames[0];
    expect(pending).toBeDefined();

    unmount();

    expect(cancelled).toEqual([pending.id]);
    expect(frames).toHaveLength(0);
  });

  test("without the count-up the points are there at once, and no next button", () => {
    render(<Reveal round={round} result={result} />);

    expect(pointsText()).toContain("850 points");
    expect(pointsText()).toContain("of 1000");
    expect(frames).toHaveLength(0);
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("the next label gives the reveal its button", () => {
    let clicked = 0;
    render(
      <Reveal
        round={round}
        result={result}
        nextLabel="Next round"
        onNext={() => {
          clicked++;
        }}
      />,
    );

    act(() => screen.getByRole("button", { name: "Next round" }).click());
    expect(clicked).toBe(1);
  });
});
