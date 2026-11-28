import { useState } from "react";
import { DecadeSlider } from "./components/DecadeSlider";
import { IngredientReference } from "./components/IngredientReference";
import { MissHint } from "./components/MissHint";
import { RecipeCard } from "./components/RecipeCard";
import { Reveal } from "./components/Reveal";
import { ScoreScreen } from "./components/ScoreScreen";
import { decadeLabel, roundPoints, totalPoints } from "./game/engine";
import { ROUNDS } from "./game/rounds";
import type { RoundResult } from "./game/types";

/** The slider's resting place: the middle of the timeline. */
const START_DECADE = 1700;

type Phase = "guess" | "missed" | "revealed";

export function App() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [guess, setGuess] = useState(START_DECADE);
  const [firstGuess, setFirstGuess] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("guess");
  const [results, setResults] = useState<RoundResult[]>([]);

  const round = ROUNDS[roundIndex];
  const score = totalPoints(results);

  function restart() {
    setRoundIndex(0);
    setGuess(START_DECADE);
    setFirstGuess(null);
    setPhase("guess");
    setResults([]);
  }

  if (!round) {
    return (
      <main className="board">
        <ScoreScreen results={results} rounds={ROUNDS} onRestart={restart} />
      </main>
    );
  }

  const last = results[results.length - 1];
  // The handlers below outlive this render, where TypeScript stops narrowing
  // `round`; `game` carries the narrowed type into them.
  const game = round;

  function finish(finalGuess: number, hintsShown: number) {
    setResults([
      ...results,
      {
        roundId: game.id,
        guess: finalGuess,
        answer: game.decade,
        hintsShown,
        points: roundPoints(finalGuess, game.decade, hintsShown),
      },
    ]);
    setPhase("revealed");
  }

  function submit() {
    if (phase === "guess") {
      if (guess === game.decade) {
        finish(guess, 0);
        return;
      }
      setFirstGuess(guess);
      setPhase("missed");
      return;
    }
    if (phase === "missed") finish(guess, 1);
  }

  function next() {
    setRoundIndex(roundIndex + 1);
    setGuess(START_DECADE);
    setFirstGuess(null);
    setPhase("guess");
  }

  const missed = phase === "missed" && firstGuess !== null;

  return (
    <main>
      <header className="masthead">
        <div>
          <h1>
            Küchen<span>uhr</span>
          </h1>
          <p className="tagline">
            Eight recipes from five centuries. Which decade do they belong to?
          </p>
        </div>
        <div className="status">
          <span className="chip">
            Recipe{" "}
            <strong>
              {roundIndex + 1}/{ROUNDS.length}
            </strong>
          </span>
          <span className="chip">
            Points <strong>{score}</strong>
          </span>
        </div>
      </header>

      <div className="board">
        {phase === "revealed" && last ? (
          <Reveal
            round={round}
            result={last}
            isLast={roundIndex + 1 === ROUNDS.length}
            onNext={next}
          />
        ) : (
          <>
            <RecipeCard
              round={round}
              index={roundIndex}
              total={ROUNDS.length}
            />
            {missed ? (
              <MissHint
                guess={firstGuess}
                answer={round.decade}
                hint={
                  firstGuess < round.decade ? round.tooEarly : round.tooLate
                }
              />
            ) : null}
            <section className="card" aria-labelledby="dating-heading">
              <span className="eyebrow">Dating</span>
              <h2 id="dating-heading">
                {missed
                  ? "Where else could it sit?"
                  : "Which decade does this recipe belong to?"}
              </h2>
              <DecadeSlider value={guess} onChange={setGuess} />
              <div className="submit-row">
                <button type="button" className="primary" onClick={submit}>
                  {missed ? "Guess again" : "Guess"} {decadeLabel(guess)}
                </button>
                <span className="hintline">
                  {missed
                    ? `Your first guess: ${decadeLabel(firstGuess)}`
                    : "Drag or tap the slider, then lock your decade in."}
                </span>
              </div>
            </section>
            <IngredientReference />
          </>
        )}
      </div>
    </main>
  );
}
