import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { PoolFile } from "./game/types";
import { ModerationApp } from "./ModerationApp";

async function fetchPool(): Promise<PoolFile> {
  const response = await fetch("/api/pool");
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
          {error} Start the dev build with <code>bun run dev:moderate</code>.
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
      onAccept={(id) => decide("/api/pool/accept", { id })}
      onReject={(id, reason) => decide("/api/pool/reject", { id, reason })}
    />
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("moderate.html has no #root");
createRoot(root).render(<ModerationPage />);
