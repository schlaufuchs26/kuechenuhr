import type { RecipeRound } from "../game/types";

interface Props {
  round: RecipeRound;
  index: number;
  total: number;
}

export function RecipeCard({ round, index, total }: Props) {
  return (
    <section className="card" aria-labelledby="recipe-heading">
      <div className="recipe-head">
        <span className="eyebrow">
          Rezept {index + 1} von {total}
        </span>
        <span className="eyebrow">Jahrzehnt gesucht</span>
      </div>
      <h2 id="recipe-heading">Was steht da auf dem Tisch?</h2>
      <ul className="ingredients">
        {round.ingredients.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="quote">
        <blockquote>{round.quote}</blockquote>
        <p className="source-note">
          Originaltext, Quelle und Jahr zeigt die Auflösung. Die Zutaten oben
          sind die moderne Übertragung.
        </p>
      </div>
    </section>
  );
}
