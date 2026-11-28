import { decadeLabel, gapInDecades, HINT_COST } from "../game/engine";

interface Props {
  guess: number;
  answer: number;
  hint: string;
}

/**
 * What a wrong guess gets: how far off it was and the one clue that points the
 * way from there. A correct guess never sees this (ticket #6395).
 */
export function MissHint({ guess, answer, hint }: Props) {
  const gap = gapInDecades(guess, answer);
  const direction = guess < answer ? "early" : "late";
  return (
    <section className="card miss" aria-labelledby="miss-heading">
      <span className="eyebrow">Not quite</span>
      <h2 id="miss-heading">
        {decadeLabel(guess)} is {gap} decade{gap === 1 ? "" : "s"} too{" "}
        {direction}
      </h2>
      <div className="hint-box">{hint}</div>
      <p className="hintline">
        One hint, −{HINT_COST} points of this round. Pick a decade and guess
        again.
      </p>
    </section>
  );
}
