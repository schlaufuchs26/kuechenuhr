import {
  decadeLabel,
  gapInDecades,
  gapVerdict,
  HINT_COST,
} from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";

interface Props {
  round: RecipeRound;
  result: RoundResult;
  isLast: boolean;
  onNext: () => void;
}

export function Reveal({ round, result, isLast, onNext }: Props) {
  const gap = gapInDecades(result.guess, round.decade);
  return (
    <section className="card reveal" aria-labelledby="reveal-heading">
      <div className="reveal-head">
        <span className="eyebrow">Revealed</span>
        <span className="points">
          {result.points} <small>points</small>
        </span>
      </div>
      <h3 id="reveal-heading">{round.dish}</h3>
      <p>
        <strong>{round.yearLabel}</strong> · {decadeLabel(round.decade)} · your
        guess: {decadeLabel(result.guess)} ({gapVerdict(gap)})
      </p>
      {result.hintsShown > 0 ? (
        <p className="hintline">
          {result.hintsShown} hint{result.hintsShown === 1 ? "" : "s"} shown, −
          {result.hintsShown * HINT_COST} points.
        </p>
      ) : null}
      <dl>
        <div>
          <dt>What dates it</dt>
          <dd>{round.why}</dd>
        </div>
        <div>
          <dt>What you take away</dt>
          <dd>{round.learn}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>
            {round.source} ·{" "}
            <a href={round.sourceUrl} target="_blank" rel="noreferrer">
              Scan
            </a>
          </dd>
        </div>
      </dl>
      <div className="submit-row">
        <button type="button" className="primary" onClick={onNext}>
          {isLast ? "See the score" : "Next recipe"}
        </button>
      </div>
    </section>
  );
}
