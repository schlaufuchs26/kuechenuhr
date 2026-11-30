#!/usr/bin/env bun
/**
 * The moderation dev server (ticket #6434): the public game on `/`, the
 * moderation build on `/moderate`, and the pool endpoints under `/api/pool`.
 * The write path exists only here and only on localhost; the deployed Pages
 * build is the static `dist/` and never carries `moderate.html`.
 *
 *   bun scripts/dev-server.ts [--port 3000] [--pool src/game/pool.json] [--no-generate]
 */
import { join, resolve } from "node:path";
import index from "../index.html";
import moderate from "../moderate.html";
import { POOL_PATH } from "../src/game/pool";
import {
  type ApiAnswer,
  type ApiOptions,
  acceptRound,
  getPool,
  rejectRound,
} from "../src/server/poolApi";

const repoRoot = resolve(import.meta.dir, "..");

function flag(name: string): string | undefined {
  const at = process.argv.indexOf(name);
  return at >= 0 ? process.argv[at + 1] : undefined;
}

const options: ApiOptions = {
  poolPath: resolve(flag("--pool") ?? join(repoRoot, POOL_PATH)),
  repoRoot,
  generate: !process.argv.includes("--no-generate"),
};
const port = Number(flag("--port") ?? process.env.PORT ?? 3000);

function respond(answer: ApiAnswer): Response {
  return Response.json(answer.body, { status: answer.status });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

const server = Bun.serve({
  port,
  hostname: "127.0.0.1",
  routes: {
    "/": index,
    "/moderate": moderate,
    "/api/pool": {
      GET: () => respond(getPool(options)),
    },
    "/api/pool/accept": {
      POST: async (request) =>
        respond(acceptRound(options, await readJson(request))),
    },
    "/api/pool/reject": {
      POST: async (request) =>
        respond(rejectRound(options, await readJson(request))),
    },
  },
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/photos/")) {
      const name = decodeURIComponent(url.pathname.slice("/photos/".length));
      if (!/^[A-Za-z0-9._-]+$/.test(name)) {
        return new Response("bad photo path", { status: 400 });
      }
      const file = Bun.file(join(repoRoot, "photos", name));
      if (await file.exists()) return new Response(file);
    }
    return new Response("not found", { status: 404 });
  },
});

console.log(`Küchenuhr dev server on http://localhost:${server.port}`);
console.log(`  public game:  http://localhost:${server.port}/`);
console.log(`  moderation:   http://localhost:${server.port}/moderate`);
console.log(
  `  pool:         ${options.poolPath} (generate ${options.generate})`,
);
