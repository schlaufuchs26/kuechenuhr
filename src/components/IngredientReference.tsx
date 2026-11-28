import { INGREDIENT_TIMELINE } from "../game/ingredients";

export function IngredientReference() {
  return (
    <details className="card reference">
      <summary>Spickzettel: wann kam was in die Küche?</summary>
      <p className="hintline" style={{ marginTop: 8 }}>
        Der Weg ohne Fachwissen: Prüfe, welche Zutat es zu welcher Zeit
        überhaupt gab. Wer Tomaten sieht, ist nach 1550; wer Backpulver sieht,
        nach 1850.
      </p>
      <ul>
        {INGREDIENT_TIMELINE.map((entry) => (
          <li key={entry.name}>
            <span>
              {entry.name} <span aria-hidden="true">·</span> {entry.note}
            </span>
            <b>{entry.since}</b>
          </li>
        ))}
      </ul>
    </details>
  );
}
