import { type ReactNode, useState } from "react";
import { decadeLabel, roundPoints } from "../game/engine";
import type { RecipeRound, RoundResult } from "../game/types";
import { DecadeSlider } from "./DecadeSlider";
import { IngredientReference } from "./IngredientReference";
import { RecipeCard } from "./RecipeCard";
import { Reveal } from "./Reveal";

/** The slider's resting place: the middle of the timeline. */
const START_DECADE = 1700;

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
 * One round played exactly as the public game plays it: one guess, then the
 * reveal with its score. No retry and no hint in between (TimeGuessr shape,
 * Evan 2026-12-02). The moderation build wraps this same component, so a
 * candidate is judged in the game the players get (ticket #6434).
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
  const [result, setResult] = useState<RoundResult | null>(null);

  function submit() {
    const scored: RoundResult = {
      roundId: round.id,
      guess,
      answer: round.decade,
      points: roundPoints(guess, round.decade),
    };
    setResult(scored);
    onRevealed(scored);
  }

  if (result) {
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
      <section className="card" aria-labelledby="dating-heading">
        <span className="eyebrow">Dating</span>
        <h2 id="dating-heading">Which decade does this recipe belong to?</h2>
        <DecadeSlider value={guess} onChange={setGuess} />
        <div className="submit-row">
          <button type="button" className="primary" onClick={submit}>
            Guess {decadeLabel(guess)}
          </button>
          <span className="hintline">
            Drag or tap the slider, then lock your decade in. One guess per
            recipe.
          </span>
        </div>
      </section>
      {showReference ? <IngredientReference /> : null}
    </>
  );
}
