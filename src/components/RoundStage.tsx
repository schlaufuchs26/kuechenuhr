import { type ReactNode, useState } from "react";
import { decadeLabel, roundPoints } from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";
import { DecadeSlider } from "./DecadeSlider";
import { IngredientReference } from "./IngredientReference";
import { MissHint } from "./MissHint";
import { RecipeCard } from "./RecipeCard";
import { Reveal } from "./Reveal";

/** The slider's resting place: the middle of the timeline. */
const START_DECADE = 1700;

type Phase = "guess" | "missed" | "revealed";

interface Props {
  round: RecipeRound;
  index: number;
  total: number;
  /** Called once, when the round's reveal is earned. */
  onRevealed: (result: RoundResult) => void;
  /** The next button after the reveal; the moderation build omits it. */
  onNext?: () => void;
  nextLabel?: string;
  /** The moderation panel, rendered beside the game without changing it. */
  aside?: ReactNode;
  /** The ingredient cheat sheet; the moderation build hides it (Evan, 2026-12-02). */
  showReference?: boolean;
}

/**
 * One round played exactly as the public game plays it: guess, one hint after
 * a miss, one retry, reveal. The moderation build wraps this same component,
 * so a candidate is judged in the game the players get (ticket #6434).
 */
export function RoundStage({
  round,
  index,
  total,
  onRevealed,
  onNext,
  nextLabel,
  aside,
  showReference = true,
}: Props) {
  const [guess, setGuess] = useState(START_DECADE);
  const [firstGuess, setFirstGuess] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>("guess");
  const [result, setResult] = useState<RoundResult | null>(null);

  function finish(finalGuess: number, hintsShown: number) {
    const scored: RoundResult = {
      roundId: round.id,
      guess: finalGuess,
      answer: round.decade,
      hintsShown,
      points: roundPoints(finalGuess, round.decade, hintsShown),
    };
    setResult(scored);
    setPhase("revealed");
    onRevealed(scored);
  }

  function submit() {
    if (phase === "guess") {
      if (guess === round.decade) {
        finish(guess, 0);
        return;
      }
      setFirstGuess(guess);
      setPhase("missed");
      return;
    }
    if (phase === "missed") finish(guess, 1);
  }

  const missed = phase === "missed" && firstGuess !== null;

  if (phase === "revealed" && result) {
    const next = nextLabel && onNext ? { nextLabel, onNext } : {};
    return (
      <>
        <Reveal round={round} result={result} {...next} />
        {aside}
      </>
    );
  }

  return (
    <>
      <RecipeCard round={round} index={index} total={total} />
      {missed ? (
        <MissHint
          guess={firstGuess}
          answer={round.decade}
          hint={firstGuess < round.decade ? round.tooEarly : round.tooLate}
        />
      ) : null}
      {aside}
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
      {showReference ? <IngredientReference /> : null}
    </>
  );
}
