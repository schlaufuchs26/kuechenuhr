import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

/**
 * Real-browser tests for what happy-dom cannot see: it has no layout engine,
 * so geometry regressions (a panel growing past the viewport, a column that
 * stops scrolling, an element pushed off-screen) pass every unit test. This
 * suite boots the actual dev server (`bun index.html`), so the shipped CSS
 * and the React tree run together in Chromium.
 *
 * A second server runs the moderation build (ticket #6434) against a pool in
 * /tmp, prepared by `e2e/prepare-pool.ts` before it starts. The repo's pool is
 * never written by a browser test.
 *
 * CI installs Playwright's own Chromium (`playwright install chromium`); the
 * fuchs box ships Chromium via nix and the Playwright CDN build lacks system
 * libs there, so point the launcher at the nix binary when it exists.
 * PLAYWRIGHT_CHROMIUM_PATH overrides both.
 */
const localChromium =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ??
  "/home/exedev/.nix-profile/bin/chromium";

// Away from the dev default (3000) so a locally running dev server does not
// collide with the test server.
const PORT = 4173;
const MODERATION_PORT = 4174;
const E2E_POOL = "/tmp/kuechenuhr-e2e-pool.json";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "**/*.playwright.ts",
  timeout: 30_000,
  // CI annotates the run with failures and keeps a browsable report; locally
  // a plain list is enough.
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  webServer: [
    {
      command: "bun index.html",
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
      env: { PORT: String(PORT) },
    },
    {
      command: `bun e2e/prepare-pool.ts && bun scripts/dev-server.ts --port ${MODERATION_PORT} --pool ${E2E_POOL} --no-generate`,
      url: `http://localhost:${MODERATION_PORT}/api/pool`,
      reuseExistingServer: false,
      env: { KUEKENUHR_E2E_POOL: E2E_POOL },
    },
  ],
  use: {
    baseURL: `http://localhost:${PORT}`,
    launchOptions: {
      ...(existsSync(localChromium) ? { executablePath: localChromium } : {}),
      args: ["--no-sandbox"],
    },
  },
});
