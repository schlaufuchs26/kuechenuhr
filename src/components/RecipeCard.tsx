import type { RecipeRound } from "../game/types";

interface Props {
  round: RecipeRound;
  index: number;
  total: number;
}

/**
 * A round is the photo and the quoted original text, nothing else. The dish
 * name and the year stay hidden, and so does the alt text's name for the dish
 * (ticket #6395).
 */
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
      <div className="dish">
        <img
          className="dish-photo"
          src={round.photo}
          alt="The dish on the table, photographed"
          width={900}
          height={675}
        />
        <div className="quote">
          <blockquote>{round.quote}</blockquote>
          <p className="source-note">
            The original text, its source and its year come with the reveal.
          </p>
        </div>
      </div>
    </section>
  );
}
