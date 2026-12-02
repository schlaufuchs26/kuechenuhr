import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { PoolFile } from "./game/types";
import { ModerationApp } from "./ModerationApp";

// The paths are relative (ticket #6459): the same page is served at /moderate
// by the dev server and under /kuechenuhr/ on fuchs.science, and a relative
// path resolves to /api/pool at the first and /kuechenuhr/api/pool at the
// second. An absolute path would escape the prefix and reach fuchs2.
const API = "api/pool";

async function fetchPool(): Promise<PoolFile> {
  const response = await fetch(API);
  if (!response.ok) throw new Error(`pool load failed: ${response.status}`);
  return (await response.json()) as PoolFile;
}

async function post(path: string, body: unknown): Promise<void> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${path} failed: ${await response.text()}`);
  }
}

/**
 * The dev build's page: it reads the queue from the local server and reloads
 * it after every decision, so the next candidate is always the pool's first.
 */
function ModerationPage() {
  const [pool, setPool] = useState<PoolFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPool()
      .then(setPool)
      .catch((cause: unknown) => setError(String(cause)));
  }, []);

  async function decide(path: string, body: unknown) {
    await post(path, body);
    setPool(await fetchPool());
  }

  if (error) {
    return (
      <main>
        <p className="card moderation-error" role="alert">
          {error} The moderation server is not answering; start it with{" "}
          <code>bun run dev:moderate</code>.
        </p>
      </main>
    );
  }
  if (!pool) {
    return (
      <main>
        <p className="card">Loading the queue…</p>
      </main>
    );
  }
  return (
    <ModerationApp
      pool={pool}
      onAccept={(id) => decide(`${API}/accept`, { id })}
      onReject={(id, reason) => decide(`${API}/reject`, { id, reason })}
    />
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("moderate.html has no #root");
createRoot(root).render(<ModerationPage />);
