import { useState } from "react";
import { decadeLabel } from "../game/engine";
import type { CandidateRound } from "../game/types";

/** Why a moderator may reject a round; the note is appended when filled. */
const REASONS = [
  "quote not in the cited text",
  "wrong decade",
  "photo dates itself",
  "quote names the date",
  "source is not public domain",
  "other",
];

interface Props {
  candidate: CandidateRound;
  busy: boolean;
  onAccept: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

/**
 * The judge's side of a round: the answer, the edition, the link to the text
 * that was checked, every gate with its evidence, and the two decisions. It
 * sits beside the game, which stays exactly the game the players get.
 */
export function ModerationPanel({
  candidate,
  busy,
  onAccept,
  onReject,
}: Props) {
  const [reason, setReason] = useState(REASONS[0] ?? "other");
  const [note, setNote] = useState("");

  function reject() {
    const text = note.trim() ? `${reason}: ${note.trim()}` : reason;
    onReject(candidate.id, text);
  }

  return (
    <aside className="card moderation" aria-labelledby="moderation-heading">
      <div className="recipe-head">
        <span className="eyebrow">Moderation</span>
        <span className="eyebrow">{candidate.proposedAt.slice(0, 10)}</span>
      </div>
      <h2 id="moderation-heading">Judge this round</h2>
      <dl>
        <div>
          <dt>Answer</dt>
          <dd>{`${decadeLabel(candidate.decade)} · ${candidate.yearLabel}`}</dd>
        </div>
        <div>
          <dt>Source</dt>
          <dd>
            {candidate.source} ·{" "}
            <a href={candidate.sourceUrl} target="_blank" rel="noreferrer">
              Scan
            </a>{" "}
            ·{" "}
            <a href={candidate.textUrl} target="_blank" rel="noreferrer">
              Text checked
            </a>
          </dd>
        </div>
        <div>
          <dt>Imprint</dt>
          <dd>{candidate.imprint}</dd>
        </div>
      </dl>
      <ul className="gates">
        {candidate.gates.map((gate) => (
          <li key={gate.name} className={gate.ok ? "gate-pass" : "gate-fail"}>
            <strong>{gate.name}</strong> {gate.ok ? "pass" : "FAIL"};{" "}
            {gate.detail}
          </li>
        ))}
      </ul>
      <div className="submit-row">
        <button
          type="button"
          className="primary"
          disabled={busy}
          onClick={() => onAccept(candidate.id)}
        >
          Accept
        </button>
      </div>
      <div className="reject-row">
        <label>
          <span className="eyebrow">Reject reason</span>
          <select
            aria-label="Reject reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          >
            {REASONS.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="eyebrow">Note (optional)</span>
          <input
            type="text"
            aria-label="Reject note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What a later reader should know"
          />
        </label>
        <button
          type="button"
          className="reject"
          disabled={busy}
          onClick={reject}
        >
          Reject
        </button>
      </div>
    </aside>
  );
}
