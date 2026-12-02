import { useState } from "react";
import { ModerationPanel } from "./components/ModerationPanel";
import { RoundStage } from "./components/RoundStage";
import type { PoolFile } from "./game/types";

interface Props {
  pool: PoolFile;
  onAccept: (id: string) => Promise<void>;
  onReject: (id: string, reason: string) => Promise<void>;
}

/**
 * The moderation build: the public game, with the first queued candidate and
 * its judge panel. A decision goes to the dev server, which writes the pool;
 * the page then shows the next candidate. It never ships: `moderate.html` is
 * served only by `bun run dev:moderate`.
 */
export function ModerationApp({ pool, onAccept, onReject }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);
  // Skipping is not a judgment (Evan, 2026-12-02): a candidate can be passed
  // over to look at the next one, and the pool keeps it queued.
  const [skipped, setSkipped] = useState<string[]>([]);
  const candidate = pool.candidates.find(
    (entry) => !skipped.includes(entry.id),
  );
  // The judge panel names the dish and the year, so it waits until the round
  // has been played to its reveal (Evan, 2026-12-02): play first, then judge.
  const judged = candidate ? revealed === candidate.id : false;

  async function decide(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <header className="masthead">
        <div>
          <h1>
            Küchen<span>uhr</span>
          </h1>
          <p className="tagline">
            Moderation build: play each candidate as the public game plays it,
            then accept or reject it.
          </p>
        </div>
        <div className="status">
          <span className="chip">
            Queue <strong>{pool.candidates.length}</strong>
          </span>
          <span className="chip">
            Pool <strong>{pool.accepted.length}</strong>
          </span>
          <span className="chip">
            Refused <strong>{pool.rejected.length}</strong>
          </span>
        </div>
      </header>

      {error ? (
        <p className="card moderation-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="board">
        {candidate ? (
          <RoundStage
            key={candidate.id}
            round={{ ...candidate, photo: candidate.photo }}
            index={0}
            total={1}
            showReference={false}
            nextLabel="Next round"
            onNext={() => setSkipped((ids) => [...ids, candidate.id])}
            onRevealed={() => setRevealed(candidate.id)}
            aside={
              judged ? (
                <ModerationPanel
                  candidate={candidate}
                  busy={busy}
                  onAccept={(id) => decide(() => onAccept(id))}
                  onReject={(id, reason) => decide(() => onReject(id, reason))}
                />
              ) : null
            }
          />
        ) : (
          <section className="card" aria-labelledby="empty-heading">
            <span className="eyebrow">Queue empty</span>
            <h2 id="empty-heading">Nothing to judge.</h2>
            <p>
              The nightly run queues five gated candidates; the pool holds{" "}
              {pool.accepted.length} accepted round
              {pool.accepted.length === 1 ? "" : "s"} and {pool.rejected.length}{" "}
              refusal
              {pool.rejected.length === 1 ? "" : "s"}. Play the public game at{" "}
              <a href="/">/</a>.
            </p>
          </section>
        )}
      </div>
    </main>
  );
}
