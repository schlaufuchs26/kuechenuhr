import { decadeLabel } from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";

interface Props {
  round: RecipeRound;
  result: RoundResult;
  /** The moderation build has no next round of its own: it omits the button. */
  nextLabel?: string;
  onNext?: () => void;
}

export function Reveal({ round, result, nextLabel, onNext }: Props) {
  return (
    <section className="card reveal" aria-labelledby="reveal-heading">
      <div className="reveal-head">
        <span className="eyebrow">Revealed</span>
        <span className="points">
          {result.points} <small>points</small>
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
