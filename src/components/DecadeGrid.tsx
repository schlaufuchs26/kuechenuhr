import {
  CENTURIES,
  centuryLabel,
  DECADES,
  decadeCellLabel,
} from "../game/engine";

interface Props {
  selected: number | null;
  onSelect: (decade: number) => void;
  disabled?: boolean;
}

const SLOTS = Array.from({ length: 10 }, (_, i) => i * 10);

export function DecadeGrid({ selected, onSelect, disabled = false }: Props) {
  return (
    <div>
      <fieldset className="grid-wrap">
        <legend className="sr-only">Jahrzehnt wählen</legend>
        {CENTURIES.map((century) => (
          <div className="decade-row" key={century}>
            <span className="era">{centuryLabel(century)}</span>
            <div className="decade-cells">
              {SLOTS.map((offset) => {
                const decade = century + offset;
                if (!DECADES.includes(decade)) {
                  return <span key={`empty-${decade}`} />;
                }
                return (
                  <button
                    key={decade}
                    type="button"
                    className="decade-cell"
                    aria-pressed={selected === decade}
                    aria-label={`${decade} bis ${decade + 9}`}
                    disabled={disabled}
                    onClick={() => onSelect(decade)}
                  >
                    {decadeCellLabel(decade)}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </fieldset>
      <p className="hintline">
        Alle acht Rezepte stammen aus der Zeit vor 1920. Die Ziffern sind das
        Jahrzehnt innerhalb des Jahrhunderts, „40“ in der Zeile „17. Jh.“ heißt
        1640–1649.
      </p>
    </div>
  );
}
