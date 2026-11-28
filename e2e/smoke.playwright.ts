import { expect, type Page, test } from "@playwright/test";

/**
 * Browser checks for what happy-dom cannot see: the slider on a phone width,
 * the reveal link, the hint that follows a wrong guess, and a full eight-round
 * run through the real CSS.
 */

const LAPTOP = { width: 1280, height: 757 };

async function pick(page: Page, decade: number) {
  await page.getByRole("slider", { name: "Decade" }).fill(String(decade));
}

test("the game boots on a laptop viewport without errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await expect(page).toHaveTitle(/Küchenuhr/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Küchenuhr",
  );
  await expect(page.getByText("Recipe 1 of 8")).toBeVisible();
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("a guess reveals the recipe, its year and its points", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await pick(page, 1550);
  await expect(page.locator(".decade-readout")).toHaveText("1550–1559");

  await page.getByRole("button", { name: "Guess 1550–1559" }).click();
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeVisible();
  await expect(page.locator(".points")).toContainText("1000");
  await expect(page.getByRole("link", { name: "Scan" })).toHaveAttribute(
    "href",
    /archive\.org/,
  );
});

test("a wrong guess gets a hint and a retry, not the answer", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await pick(page, 1800);
  await page.getByRole("button", { name: "Guess 1800–1809" }).click();
  await expect(page.getByRole("heading", { name: /too late/ })).toBeVisible();
  await expect(page.locator(".hint-box")).toContainText(
    "No ingredient on this table comes from the Americas",
  );
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeHidden();

  await pick(page, 1550);
  await page.getByRole("button", { name: "Guess again 1550–1559" }).click();
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeVisible();
  await expect(page.locator(".points")).toContainText("880");
});

test("the slider fits a phone width", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto("/");

  const width = await page.evaluate(() => ({
    scroll: document.scrollingElement?.scrollWidth ?? 0,
    inner: window.innerWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.inner);
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  await expect(page.locator(".decade-readout")).toHaveText("1700–1709");
});

test("eight rounds end on the score screen", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  for (let i = 0; i < 8; i++) {
    await pick(page, 1550);
    await page.getByRole("button", { name: /^Guess 1550/ }).click();
    const retry = page.getByRole("button", { name: /^Guess again/ });
    if (await retry.isVisible()) await retry.click();
    await page
      .getByRole("button", {
        name: i === 7 ? "See the score" : "Next recipe",
      })
      .click();
  }

  await expect(
    page.getByRole("heading", { name: "Your dating" }),
  ).toBeVisible();
  await expect(page.getByText(/of 8000 points/)).toBeVisible();
});
