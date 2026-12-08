#!/usr/bin/env bun
/**
 * The Küchenuhr pool CLI, used by the nightly cron and by hand.
 *
 *   bun scripts/nightly.ts propose --input candidates.json
 *   bun scripts/nightly.ts expire
 *   bun scripts/nightly.ts assets
 *   bun scripts/nightly.ts status
 *   bun scripts/nightly.ts gate
 *
 * `gate` is the cron job's own command (ticket #6566): it prints the skip
 * marker once ten or more candidates wait unjudged, so a full backlog costs no
 * session. `propose` runs every gate before a candidate reaches the moderation queue:
 * the quote must occur in the fetched text of the cited edition, the imprint
 * line must be in the same text and name the year, the quote must not name its
 * own date, and the photo's vision note must start with CLEAN. A refusal is
 * recorded in the pool with its gate. `expire` drops unjudged candidates older
 * than three days, `assets` regenerates the public bundle's accepted pool and
 * photo map, `status` prints the queue counts.
 */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  expireQueue,
  gateLine,
  parseProposeInput,
  proposeCandidates,
  queueStatus,
} from "../src/game/nightly";
import { POOL_PATH, readPool, writeDerivedFiles } from "../src/game/pool";

const repoRoot = resolve(import.meta.dir, "..");
const poolPath = join(repoRoot, POOL_PATH);

function flag(name: string): string | undefined {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] : undefined;
}

async function main(): Promise<void> {
  const command = process.argv[2];

  if (command === "assets") {
    const pool = readPool(poolPath);
    writeDerivedFiles(pool, repoRoot);
    const photos = new Set(pool.accepted.map((round) => round.photo));
    console.log(
      `wrote accepted.json (${pool.accepted.length} rounds) and photoAssets.ts (${photos.size} photos)`,
    );
    return;
  }

  if (command === "status") {
    const status = queueStatus(readPool(poolPath));
    const age =
      status.oldestCandidateDays === null
        ? "none"
        : `${status.oldestCandidateDays} day(s)`;
    console.log(
      `candidates ${status.candidates}, accepted ${status.accepted}, rejected ${status.rejected}, oldest candidate ${age}`,
    );
    return;
  }

  if (command === "gate") {
    console.log(gateLine(readPool(poolPath)));
    return;
  }

  if (command === "expire") {
    const expired = expireQueue({ poolPath, repoRoot });
    for (const entry of expired) {
      console.log(`expired ${entry.id}: ${entry.reason}`);
    }
    if (expired.length === 0) console.log("no candidate expired");
    return;
  }

  if (command === "propose") {
    const input = flag("--input");
    if (!input) throw new Error("propose needs --input <candidates.json>");
    const raw = JSON.parse(readFileSync(resolve(input), "utf8"));
    const candidates = parseProposeInput(raw);
    const result = await proposeCandidates({
      poolPath,
      repoRoot,
      input: candidates,
    });
    for (const round of result.queued) {
      console.log(`queued ${round.id}: ${round.gates.length} gates passed`);
    }
    for (const refusal of result.refused) {
      console.log(
        `refused ${refusal.id}: ${refusal.gate.name}: ${refusal.gate.detail}`,
      );
    }
    for (const entry of result.expired) {
      console.log(`expired ${entry.id}: ${entry.reason}`);
    }
    console.log(
      `${result.queued.length} queued, ${result.refused.length} refused, ${result.expired.length} expired`,
    );
    return;
  }

  throw new Error(
    `unknown command ${command ?? "(none)"}; use propose, expire, assets, status or gate`,
  );
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
