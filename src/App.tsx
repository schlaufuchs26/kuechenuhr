import { useState } from "react";
import { DecadeGrid } from "./components/DecadeGrid";
import { HintPanel } from "./components/HintPanel";
import { IngredientReference } from "./components/IngredientReference";
import { RecipeCard } from "./components/RecipeCard";
import { Reveal } from "./components/Reveal";
import { ScoreScreen } from "./components/ScoreScreen";
import { decadeLabel, roundPoints, totalPoints } from "./game/engine";
import { ROUNDS } from "./game/rounds";
import type { RoundResult } from "./game/types";

export function App() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const [opened, setOpened] = useState<number[]>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [revealed, setRevealed] = useState(false);

  const round = ROUNDS[roundIndex];
  const score = totalPoints(results);

  function restart() {
    setRoundIndex(0);
    setGuess(null);
    setOpened([]);
    setResults([]);
    setRevealed(false);
  }

  if (!round) {
    return (
      <main className="board">
        <ScoreScreen results={results} rounds={ROUNDS} onRestart={restart} />
      </main>
    );
  }

  const lastPoints =
    results.length > 0 ? (results[results.length - 1]?.points ?? 0) : 0;

  function submit() {
    if (guess === null || !round) return;
    const points = roundPoints(guess, round.decade, opened.length);
    setResults([
      ...results,
      {
        roundId: round.id,
        guess,
        answer: round.decade,
        hintsOpened: opened.length,
        points,
      },
    ]);
    setRevealed(true);
  }

  function next() {
    setRoundIndex(roundIndex + 1);
    setGuess(null);
    setOpened([]);
    setRevealed(false);
  }

  function openHint(index: number) {
    if (revealed || opened.includes(index)) return;
    setOpened([...opened, index]);
  }

  return (
    <main>
      <header className="masthead">
        <div>
          <h1>
            Küchen<span>uhr</span>
          </h1>
          <p className="tagline">
            Acht Rezepte aus fünf Jahrhunderten. In welches Jahrzehnt gehören
            sie?
          </p>
        </div>
        <div className="status">
          <span className="chip">
            Rezept{" "}
            <strong>
              {roundIndex + 1}/{ROUNDS.length}
            </strong>
          </span>
          <span className="chip">
            Punkte <strong>{score}</strong>
          </span>
        </div>
      </header>

      <div className="board">
        {revealed && guess !== null ? (
          <Reveal
            round={round}
            guess={guess}
            points={lastPoints}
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
            <HintPanel
              hints={round.hints}
              opened={opened}
              onOpen={openHint}
              disabled={revealed}
            />
            <section className="card" aria-labelledby="dating-heading">
              <span className="eyebrow">Datierung</span>
              <h2 id="dating-heading">
                In welches Jahrzehnt gehört das Rezept?
              </h2>
              <DecadeGrid selected={guess} onSelect={setGuess} />
              <div className="submit-row">
                <button
                  type="button"
                  className="primary"
                  disabled={guess === null}
                  onClick={submit}
                >
                  Tipp abgeben
                </button>
                <span className="hintline">
                  {guess === null
                    ? "Wähle ein Jahrzehnt im Raster."
                    : `Dein Tipp: ${decadeLabel(guess)}`}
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
