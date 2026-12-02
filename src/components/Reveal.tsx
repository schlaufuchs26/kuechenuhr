import { useEffect, useState } from "react";
import { decadeLabel, roundPoints } from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";

interface Props {
  round: RecipeRound;
  result: RoundResult;
  /** The moderation build has no next round of its own: it omits the button. */
  nextLabel?: string;
  onNext?: () => void;
  /**
   * The count-up, off under `bun test` so the tests read the final number;
   * a test that measures the climb turns it on.
   */
  animate?: boolean;
}

/** Tests read the final number; the browser watches it climb (TimeGuessr). */
const ANIMATE = process.env.NODE_ENV !== "test";
const COUNT_MS = 700;

export function Reveal({
  round,
  result,
  nextLabel,
  onNext,
  animate = ANIMATE,
}: Props) {
  const max = roundPoints(round.decade, round.decade);
  const [shown, setShown] = useState(animate ? 0 : result.points);

  useEffect(() => {
    if (!animate) return;
    const started = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const part = Math.min(1, (now - started) / COUNT_MS);
      const eased = 1 - (1 - part) ** 3;
      setShown(Math.round(result.points * eased));
      if (part < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [animate, result.points]);

  return (
    <section className="card reveal" aria-labelledby="reveal-heading">
      <div className="reveal-head">
        <span className="eyebrow">Revealed</span>
        <span className="points">
          {shown} <small>points</small>{" "}
          <span className="points-max">of {max}</span>
        </span>
      </div>
      <h3 id="reveal-heading">{round.dish}</h3>
      <img
        className="dish-photo"
        src={round.photo}
        alt={round.dish}
        width={900}
        height={675}
      />
      <p>
        <strong>{round.yearLabel}</strong> · {decadeLabel(round.decade)} · your
        guess: {decadeLabel(result.guess)}
      </p>
      <p>
        {round.why} {round.learn}
      </p>
      <p className="hintline">
        {round.source} ·{" "}
        <a href={round.sourceUrl} target="_blank" rel="noreferrer">
          Scan
        </a>
      </p>
      {nextLabel && onNext ? (
        <div className="submit-row">
          <button type="button" className="primary" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}
