import { expect, type Page, test } from "@playwright/test";

/**
 * The moderation build, end to end against the dev server's temp pool: the
 * round is played first, the judge then sees the answer, the source and the
 * gates beside the reveal, and Accept and Reject both reach the pool file
 * (ticket #6434, #6471).
 */
const MODERATION = "http://localhost:4174";

/** Plays the round from the slider's resting decade: one miss, then the retry. */
async function playRound(page: Page) {
  await page.getByRole("button", { name: /^Guess / }).click();
  await page.getByRole("button", { name: /^Guess again/ }).click();
  await expect(
    page.getByRole("heading", { name: "Judge this round" }),
  ).toBeVisible();
}

test("the dev build accepts one round and rejects the next", async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${MODERATION}/moderate`);
  // The judge names the dish and the year, so it waits for the reveal; the
  // moderation build also hides the cheat sheet that names the years.
  await expect(
    page.getByRole("heading", { name: "Judge this round" }),
  ).toHaveCount(0);
  await expect(page.getByText(/Cheat sheet/)).toHaveCount(0);
  // The game is playable first, as the public game plays it.
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  await expect(page.locator(".dish-photo")).toBeVisible();
  await expect(page.locator(".status .chip").first()).toHaveText(/Queue\s*2/);

  await playRound(page);
  await expect(page.getByText("1740–1749 · 1747")).toBeVisible();
  await expect(page.getByText(/quote found at offset 42/)).toBeVisible();

  await page.getByRole("button", { name: "Accept" }).click();
  await expect(page.locator(".status .chip").first()).toHaveText(/Queue\s*1/);

  await playRound(page);
  await page.getByLabel("Reject reason").selectOption("wrong decade");
  await page.getByRole("button", { name: "Reject" }).click();
  await expect(
    page.getByRole("heading", { name: "Nothing to judge." }),
  ).toBeVisible();
  expect(pageErrors).toEqual([]);

  const answer = await request.get(`${MODERATION}/api/pool`);
  expect(answer.ok()).toBe(true);
  const pool = (await answer.json()) as {
    candidates: unknown[];
    accepted: Array<{ id: string }>;
    rejected: Array<{ id: string; reason: string }>;
  };
  expect(pool.candidates).toEqual([]);
  expect(pool.accepted.map((round) => round.id)).toEqual(["e2e-accept"]);
  expect(pool.rejected[0]?.id).toBe("e2e-reject");
  expect(pool.rejected[0]?.reason).toBe("wrong decade");
});
