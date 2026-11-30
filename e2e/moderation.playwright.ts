import { expect, test } from "@playwright/test";

/**
 * The moderation build, end to end against the dev server's temp pool: the
 * judge sees the answer, the source and the gates while the round is playable,
 * and Accept and Reject both reach the pool file (ticket #6434).
 */
const MODERATION = "http://localhost:4174";

test("the dev build accepts one round and rejects the next", async ({
  page,
  request,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto(`${MODERATION}/moderate`);
  await expect(
    page.getByRole("heading", { name: "Judge this round" }),
  ).toBeVisible();
  await expect(page.getByText("1740–1749 · 1747")).toBeVisible();
  await expect(page.getByText(/quote found at offset 42/)).toBeVisible();
  // The game is playable beside the judge panel.
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  await expect(page.locator(".dish-photo")).toBeVisible();
  await expect(page.locator(".status .chip").first()).toHaveText(/Queue\s*2/);

  await page.getByRole("button", { name: "Accept" }).click();
  await expect(page.locator(".status .chip").first()).toHaveText(/Queue\s*1/);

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
