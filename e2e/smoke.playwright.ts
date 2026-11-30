import { expect, type Page, test } from "@playwright/test";

/**
 * Browser checks for what happy-dom cannot see: the slider and the photo on a
 * phone width, the reveal link, the vague miss feedback, the archive, and a
 * full five-round run through the real CSS.
 */

const LAPTOP = { width: 1280, height: 757 };
/** A day with one accepted round (the seed's oldest), for exact answers. */
const ONE_ROUND_DAY = "/?day=2026-11-21";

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
  await expect(page.getByText("Recipe 1 of 5")).toBeVisible();
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("the round shows a loaded photo next to the quote", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  const photo = page.locator(".dish-photo");
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute("src", /\.jpg$/);
  // The image element is visible before the bytes arrive; poll until it has
  // decoded, so a broken photo path still fails the check.
  await expect
    .poll(() => photo.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
});

test("a guess reveals the recipe, its year and its points", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto(ONE_ROUND_DAY);

  await pick(page, 1550);
  await expect(page.locator(".decade-readout")).toHaveText("1550–1559");

  await page.getByRole("button", { name: "Guess 1550–1559" }).click();
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeVisible();
  await expect(page.locator(".points")).toContainText("1000");
  await expect(page.getByRole("link", { name: "Scan" })).toHaveAttribute(
    "href",
    /archive\.org/,
  );
  await expect(page.locator(".reveal")).not.toContainText("decades off");
});

test("a wrong guess gets a vague direction, a hint and a retry", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto(ONE_ROUND_DAY);

  await pick(page, 1800);
  await page.getByRole("button", { name: "Guess 1800–1809" }).click();
  const heading = page.getByRole("heading", { name: /That is/ });
  await expect(heading).toHaveText("That is much too late");
  await expect(heading).not.toContainText(/\d/);
  await expect(page.locator(".hint-box")).toContainText(
    "Nothing in this recipe comes from the Americas",
  );
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeHidden();
  await expect(page.locator(".dish-photo")).toBeVisible();

  await pick(page, 1550);
  await page.getByRole("button", { name: "Guess again 1550–1559" }).click();
  await expect(page.getByRole("heading", { name: "Prune tart" })).toBeVisible();
  await expect(page.locator(".points")).toContainText("880");
});

test("the slider and the photo fit a phone width", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto("/");

  const width = await page.evaluate(() => ({
    scroll: document.scrollingElement?.scrollWidth ?? 0,
    inner: window.innerWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.inner);
  await expect(page.getByRole("slider", { name: "Decade" })).toBeVisible();
  await expect(page.locator(".decade-readout")).toHaveText("1700–1709");
  await expect(page.locator(".dish-photo")).toBeVisible();
});

test("the archive walks back a day and keeps the URL", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/?day=2026-11-25");
  await expect(page.getByText("Recipe 1 of 5")).toBeVisible();

  await page.getByRole("button", { name: "← Earlier" }).click();
  await expect(page.getByText("Recipe 1 of 4")).toBeVisible();
  await expect(page).toHaveURL(/day=2026-11-24/);
  await expect(page.getByLabel("Play a day")).toHaveValue("2026-11-24");
});

test("five rounds end on the score screen", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  for (let i = 0; i < 5; i++) {
    await pick(page, 1550);
    await page.getByRole("button", { name: /^Guess 1550/ }).click();
    const retry = page.getByRole("button", { name: /^Guess again/ });
    if (await retry.isVisible()) await retry.click();
    await page
      .getByRole("button", {
        name: i === 4 ? "See the score" : "Next recipe",
      })
      .click();
  }

  await expect(
    page.getByRole("heading", { name: "Your dating" }),
  ).toBeVisible();
  await expect(page.getByText(/of 5000 points/)).toBeVisible();
});
