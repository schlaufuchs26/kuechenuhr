import { HINT_COST } from "../game/engine";
import type { Hint, HintKind } from "../game/types";

const LABELS: Record<HintKind, string> = {
  zutaten: "Zutatendaten",
  technik: "Küchentechnik",
  text: "Spur im Text",
};

interface Props {
  hints: Hint[];
  opened: number[];
  onOpen: (index: number) => void;
  disabled: boolean;
}

export function HintPanel({ hints, opened, onOpen, disabled }: Props) {
  return (
    <section className="card" aria-labelledby="hints-heading">
      <span className="eyebrow">Hilfen</span>
      <h2 id="hints-heading">Drei Spuren, jede kostet {HINT_COST} Punkte</h2>
      <div className="hints">
        {hints.map((hint, index) => {
          const isOpen = opened.includes(index);
          return (
            <button
              key={hint.kind}
              type="button"
              className="hint-btn"
              disabled={isOpen || disabled}
              onClick={() => onOpen(index)}
            >
              {isOpen
                ? `✓ ${LABELS[hint.kind]}`
                : `${LABELS[hint.kind]} öffnen · −${HINT_COST}`}
            </button>
          );
        })}
      </div>
      {hints.map((hint, index) =>
        opened.includes(index) ? (
          <div className="hint-box" key={`${hint.kind}-text`}>
            <strong>{LABELS[hint.kind]}:</strong> {hint.text}
          </div>
        ) : null,
      )}
    </section>
  );
}
