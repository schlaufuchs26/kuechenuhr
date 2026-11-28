import { HINT_COST, missDirection } from "../game/engine";

interface Props {
  guess: number;
  answer: number;
  hint: string;
}

/**
 * What a wrong guess gets: a vague direction in words and the one clue that
 * points the way from there. No decade counts, no distances in years; a
 * correct guess never sees this (ticket #6395).
 */
export function MissHint({ guess, answer, hint }: Props) {
  return (
    <section className="card miss" aria-labelledby="miss-heading">
      <span className="eyebrow">Not quite</span>
      <h2 id="miss-heading">That is {missDirection(guess, answer)}</h2>
      <div className="hint-box">{hint}</div>
      <p className="hintline">
        One hint, −{HINT_COST} points of this round. Pick a decade and guess
        again.
      </p>
    </section>
  );
}
