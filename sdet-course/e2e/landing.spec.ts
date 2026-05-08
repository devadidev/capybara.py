import { test, expect } from "@playwright/test";

test("landing page loads with hero, navigation and CTAs", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("hero-title")).toBeVisible();
  await expect(page.getByTestId("cta-start")).toBeVisible();
  await expect(page.getByTestId("cta-labs")).toBeVisible();
  await expect(page.getByTestId("animated-order-book")).toBeVisible();
});

test("primary nav routes to dashboard, modules, labs, glossary, interview", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("nav-dashboard").click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByTestId("dashboard")).toBeVisible();

  await page.getByTestId("nav-modules").click();
  await expect(page).toHaveURL(/\/modules$/);
  await expect(page.getByTestId("modules-page")).toBeVisible();

  await page.getByTestId("nav-labs").click();
  await expect(page).toHaveURL(/\/labs$/);
  await expect(page.getByTestId("labs-page")).toBeVisible();

  await page.getByTestId("nav-glossary").click();
  await expect(page).toHaveURL(/\/glossary$/);
  await expect(page.getByTestId("glossary-page")).toBeVisible();

  await page.getByTestId("nav-interview").click();
  await expect(page).toHaveURL(/\/interview$/);
  await expect(page.getByTestId("interview-page")).toBeVisible();
});
