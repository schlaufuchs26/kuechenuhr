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
          Recipe {index + 1} of {total}
        </span>
        <span className="eyebrow">Decade wanted</span>
      </div>
      <h2 id="recipe-heading">What is on the table?</h2>
      <ul className="ingredients">
        {round.ingredients.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="quote">
        <blockquote>{round.quote}</blockquote>
        <p className="source-note">
          The original text, its source and its year come with the reveal. The
          ingredients above are the modern rendering.
        </p>
      </div>
    </section>
  );
}
