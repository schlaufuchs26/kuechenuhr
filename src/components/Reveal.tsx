import { decadeLabel, gapInDecades, gapVerdict } from "../game/engine";
import type { RecipeRound } from "../game/types";

interface Props {
  round: RecipeRound;
  guess: number;
  points: number;
  isLast: boolean;
  onNext: () => void;
}

export function Reveal({ round, guess, points, isLast, onNext }: Props) {
  const gap = gapInDecades(guess, round.decade);
  return (
    <section className="card reveal" aria-labelledby="reveal-heading">
      <div className="reveal-head">
        <span className="eyebrow">Aufgelöst</span>
        <span className="points">
          {points} <small>Punkte</small>
        </span>
      </div>
      <h3 id="reveal-heading">{round.dish}</h3>
      <p>
        <strong>{round.yearLabel}</strong> · {decadeLabel(round.decade)} · dein
        Tipp: {decadeLabel(guess)} ({gapVerdict(gap)})
      </p>
      <dl>
        <div>
          <dt>Was daran datiert</dt>
          <dd>{round.why}</dd>
        </div>
        <div>
          <dt>Was du mitnimmst</dt>
          <dd>{round.learn}</dd>
        </div>
        <div>
          <dt>Quelle</dt>
          <dd>
            {round.source} ·{" "}
            <a href={round.sourceUrl} target="_blank" rel="noreferrer">
              Digitalisat
            </a>
          </dd>
        </div>
      </dl>
      <div className="submit-row">
        <button type="button" className="primary" onClick={onNext}>
          {isLast ? "Zum Ergebnis" : "Nächstes Rezept"}
        </button>
      </div>
    </section>
  );
}
