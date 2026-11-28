import { expect, test } from "@playwright/test";

/**
 * Browser checks for what happy-dom cannot see: the decade grid on a phone
 * width, the reveal link, and a full eight-round run through the real CSS.
 */

const LAPTOP = { width: 1280, height: 757 };

test("the game boots on a laptop viewport without errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await expect(page).toHaveTitle(/Küchenuhr/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Küchenuhr",
  );
  await expect(page.getByText("Rezept 1 von 8")).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("a guess reveals the recipe, its year and its points", async ({
  page,
}) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  await page.getByRole("button", { name: "1550 bis 1559" }).click();
  await expect(page.getByText("Dein Tipp: 1550–1559")).toBeVisible();

  await page.getByRole("button", { name: "Tipp abgeben" }).click();
  await expect(
    page.getByRole("heading", { name: "Pflaumentorte" }),
  ).toBeVisible();
  await expect(page.locator(".points")).toContainText("1000");
  await expect(page.getByRole("link", { name: "Digitalisat" })).toHaveAttribute(
    "href",
    /archive\.org/,
  );
});

test("the decade grid fits a phone width", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto("/");

  const width = await page.evaluate(() => ({
    scroll: document.scrollingElement?.scrollWidth ?? 0,
    inner: window.innerWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.inner);
  await expect(
    page.getByRole("button", { name: "1550 bis 1559" }),
  ).toBeVisible();
});

test("eight rounds end on the score screen", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await page.goto("/");

  for (let i = 0; i < 8; i++) {
    await page.getByRole("button", { name: "1550 bis 1559" }).click();
    await page.getByRole("button", { name: "Tipp abgeben" }).click();
    await page
      .getByRole("button", {
        name: i === 7 ? "Zum Ergebnis" : "Nächstes Rezept",
      })
      .click();
  }

  await expect(
    page.getByRole("heading", { name: "Deine Datierung" }),
  ).toBeVisible();
  await expect(page.getByText(/von 8000 Punkten/)).toBeVisible();
});
