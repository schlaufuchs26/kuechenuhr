import { INGREDIENT_TIMELINE } from "../game/ingredients";

export function IngredientReference() {
  return (
    <details className="card reference">
      <summary>Cheat sheet: when did it reach the kitchen?</summary>
      <p className="hintline" style={{ marginTop: 8 }}>
        The route that needs no specialist knowledge: check which ingredients
        even existed at the time. A tomato means after 1550; baking powder means
        after 1850.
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
