import { CENTURIES, centuryLabel, DECADES, decadeLabel } from "../game/engine";

interface Props {
  value: number;
  onChange: (decade: number) => void;
}

const MIN = DECADES[0] ?? 1500;
const MAX = DECADES[DECADES.length - 1] ?? 1910;

/**
 * One control, one look: a slider whose readout is the decade it stands on.
 * The old grid of two-digit cells needed a paragraph to explain itself
 * (ticket #6395).
 */
export function DecadeSlider({ value, onChange }: Props) {
  return (
    <div className="picker">
      <output className="decade-readout" htmlFor="decade-slider">
        {decadeLabel(value)}
      </output>
      <input
        id="decade-slider"
        className="decade-slider"
        type="range"
        min={MIN}
        max={MAX}
        step={10}
        value={value}
        aria-label="Decade"
        aria-valuetext={decadeLabel(value)}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="ticks" aria-hidden="true">
        {CENTURIES.map((century, index) => (
          <span
            key={century}
            className="tick"
            style={{
              left: `${((century - MIN) / (MAX - MIN)) * 100}%`,
              transform:
                index === 0
                  ? "none"
                  : index === CENTURIES.length - 1
                    ? "translateX(-100%)"
                    : "translateX(-50%)",
            }}
          >
            {centuryLabel(century)}
          </span>
        ))}
      </div>
    </div>
  );
}
