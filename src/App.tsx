import { useState } from "react";
import { RoundStage } from "./components/RoundStage";
import { ScoreScreen } from "./components/ScoreScreen";
import { addDays, utcDay } from "./game/daily";
import { totalPoints } from "./game/engine";
import { FIRST_ACCEPTED_DAY, roundsFor } from "./game/publicPool";
import type { RoundResult } from "./game/types";

/** `?day=YYYY-MM-DD`, or null when the query carries no usable day. */
export function dayFromLocation(
  search: string = window.location.search,
): string | null {
  const value = new URLSearchParams(search).get("day");
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function writeDayToLocation(day: string, today: string): void {
  const url = new URL(window.location.href);
  if (day === today) url.searchParams.delete("day");
  else url.searchParams.set("day", day);
  window.history.replaceState(
    null,
    "",
    `${url.pathname}${url.search}${url.hash}`,
  );
}

interface Props {
  /** Tests pin the day; the page reads `?day=` and otherwise plays today. */
  day?: string;
}

/**
 * The public game: one day's five accepted rounds, and an archive of every
 * earlier day (`?day=YYYY-MM-DD`). The pool it draws from is the accepted half
 * of `src/game/pool.json`; nothing pending or refused is in the bundle.
 */
export function App({ day: pinnedDay }: Props = {}) {
  const today = utcDay();
  const first = FIRST_ACCEPTED_DAY ?? today;
  const [day, setDay] = useState(pinnedDay ?? dayFromLocation() ?? today);
  const [roundIndex, setRoundIndex] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);

  const rounds = roundsFor(day);
  const round = rounds[roundIndex];
  const score = totalPoints(results);

  function changeDay(next: string) {
    const clamped = next < first ? first : next > today ? today : next;
    setDay(clamped);
    setRoundIndex(0);
    setResults([]);
    writeDayToLocation(clamped, today);
  }

  function restart() {
    setRoundIndex(0);
    setResults([]);
  }

  return (
    <main>
      <header className="masthead">
        <div>
          <h1>
            Küchen<span>uhr</span>
          </h1>
          <p className="tagline">
            Five recipes a day from five centuries. Which decade do they belong
            to?
          </p>
        </div>
        <div className="status">
          <span className="chip">
            Recipe{" "}
            <strong>
              {rounds.length === 0 ? 0 : roundIndex + 1}/{rounds.length}
            </strong>
          </span>
          <span className="chip">
            Points <strong>{score}</strong>
          </span>
        </div>
      </header>

      <nav className="archive" aria-label="Archive">
        <button
          type="button"
          className="archive-step"
          onClick={() => changeDay(addDays(day, -1))}
          disabled={day <= first}
        >
          ← Earlier
        </button>
        <label className="archive-date">
          <span>Play</span>
          <input
            type="date"
            aria-label="Play a day"
            min={first}
            max={today}
            value={day}
            onChange={(event) => changeDay(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="archive-step"
          onClick={() => changeDay(addDays(day, 1))}
          disabled={day >= today}
        >
          Later →
        </button>
        {day !== today ? (
          <button
            type="button"
            className="archive-today"
            onClick={() => changeDay(today)}
          >
            Today
          </button>
        ) : null}
      </nav>

      <div className="board">
        {rounds.length === 0 ? (
          <section className="card" aria-labelledby="empty-heading">
            <span className="eyebrow">Nothing to play</span>
            <h2 id="empty-heading">No recipes were accepted for {day}.</h2>
            <p>
              The nightly run proposes five rounds and a person accepts them in
              the moderation build; the archive starts with the first accepted
              round.
            </p>
            {day !== today ? (
              <div className="submit-row">
                <button
                  type="button"
                  className="primary"
                  onClick={() => changeDay(today)}
                >
                  Play today
                </button>
              </div>
            ) : null}
          </section>
        ) : round ? (
          <RoundStage
            key={`${day}:${round.id}`}
            round={round}
            index={roundIndex}
            total={rounds.length}
            onRevealed={(result) => setResults((all) => [...all, result])}
            onNext={() => setRoundIndex((index) => index + 1)}
            nextLabel={
              roundIndex + 1 === rounds.length ? "See the score" : "Next recipe"
            }
          />
        ) : (
          <ScoreScreen results={results} rounds={rounds} onRestart={restart} />
        )}
      </div>
    </main>
  );
}
