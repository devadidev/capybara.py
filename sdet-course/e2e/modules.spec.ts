import { test, expect } from "@playwright/test";

test("module → lesson navigation", async ({ page }) => {
  await page.goto("/modules");
  await expect(page.getByTestId("modules-page")).toBeVisible();
  await page.getByTestId("module-card-trading-first-principles").click();
  await expect(page).toHaveURL(/\/modules\/trading-first-principles$/);
  await expect(page.getByTestId("module-page")).toBeVisible();

  await page.getByTestId("lesson-link-what-is-a-market").click();
  await expect(page).toHaveURL(/\/modules\/trading-first-principles\/what-is-a-market$/);
  await expect(page.getByTestId("lesson-title")).toContainText("Market");
  await expect(page.getByTestId("lesson-next")).toBeVisible();
});
