import { writeFileSync } from "node:fs";
import type { CandidateRound, PoolFile } from "../src/game/types";
import { makeCandidate } from "../tests/fixtures";

/**
 * Playwright's moderation server needs a queue to judge. The pool is written
 * to /tmp, never into the repo, so a browser test can accept and reject
 * without touching `src/game/pool.json`.
 */
const target =
  process.env.KUEKENUHR_E2E_POOL ?? "/tmp/kuechenuhr-e2e-pool.json";

function candidate(id: string, dish: string): CandidateRound {
  return {
    ...makeCandidate({ id, dish }),
    proposedAt: new Date().toISOString(),
    gates: [
      { name: "shape", ok: true, detail: "all fields present" },
      { name: "quote-in-source", ok: true, detail: "quote found at offset 42" },
      { name: "imprint-year", ok: true, detail: "imprint names 1747" },
      { name: "no-self-date", ok: true, detail: "quote carries no date" },
      { name: "photo-clean", ok: true, detail: "CLEAN: plain bowl" },
    ],
  };
}

const pool: PoolFile = {
  version: 1,
  candidates: [
    candidate("e2e-accept", "E2E pudding"),
    candidate("e2e-reject", "E2E second pudding"),
  ],
  accepted: [],
  rejected: [],
};

writeFileSync(target, `${JSON.stringify(pool, null, 2)}\n`);
console.log(`wrote ${target} with ${pool.candidates.length} candidates`);
