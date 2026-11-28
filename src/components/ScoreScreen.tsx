import {
  decadeLabel,
  gapInDecades,
  maxPoints,
  totalPoints,
  verdict,
} from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";

interface Props {
  results: RoundResult[];
  rounds: RecipeRound[];
  onRestart: () => void;
}

export function ScoreScreen({ results, rounds, onRestart }: Props) {
  const total = totalPoints(results);
  const max = maxPoints(rounds.length);
  const v = verdict(total, max);
  return (
    <section className="card" aria-labelledby="score-heading">
      <span className="eyebrow">Eight recipes, eight decades</span>
      <h2 id="score-heading">Your dating</h2>
      <table className="score-table">
        <thead>
          <tr>
            <th scope="col">Recipe</th>
            <th scope="col">Year</th>
            <th scope="col">Guess</th>
            <th scope="col" className="num">
              Off by
            </th>
            <th scope="col" className="num">
              Points
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((result) => {
            const round = rounds.find((r) => r.id === result.roundId);
            const gap = gapInDecades(result.guess, result.answer);
            return (
              <tr key={result.roundId}>
                <td>{round ? round.dish : result.roundId}</td>
                <td>{round ? round.yearLabel : result.answer}</td>
                <td>{decadeLabel(result.guess)}</td>
                <td className="num">
                  {gap === 0 ? "0" : `${gap} decade${gap === 1 ? "" : "s"}`}
                </td>
                <td className="num">{result.points}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="total">
        <span>
          <span className="big">{total}</span> of {max} points
        </span>
        <span className="verdict">{v.label}</span>
      </div>
      <p style={{ marginTop: 10 }}>{v.text}</p>
      <div className="submit-row">
        <button type="button" className="primary" onClick={onRestart}>
          Play again
        </button>
      </div>
    </section>
  );
}
