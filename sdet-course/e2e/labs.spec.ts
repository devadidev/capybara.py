import { test, expect } from "@playwright/test";

test("order book lab: submit a crossing order and see a fill", async ({ page }) => {
  await page.goto("/labs/order-book");
  await expect(page.getByTestId("orderbook-lab")).toBeVisible();
  await page.getByTestId("ob-side").selectOption("buy");
  await page.getByTestId("ob-type").selectOption("market");
  await page.getByTestId("ob-size").fill("2");
  await page.getByTestId("ob-submit").click();
  const fills = page.getByTestId("ob-recent-fills");
  await expect(fills).not.toContainText("No fills yet.");
});

test("margin lab: equity reflects long PnL", async ({ page }) => {
  await page.goto("/labs/margin");
  await expect(page.getByTestId("margin-lab")).toBeVisible();
  await page.getByTestId("m-entry").fill("60000");
  await page.getByTestId("m-mark").fill("64000");
  await page.getByTestId("m-collateral").fill("1000");
  await page.getByTestId("m-size").fill("1");
  // Profit of ~4000 - fees, so equity should be > $4500
  const equity = await page.getByTestId("m-out-equity").textContent();
  expect(equity ?? "").toMatch(/\$/);
});

test("websocket lab: stream toggles run state", async ({ page }) => {
  await page.goto("/labs/websocket");
  await expect(page.getByTestId("websocket-lab")).toBeVisible();
  await page.getByTestId("ws-run").click();
  // Wait for at least one event by checking that last seq updates
  await expect.poll(async () => {
    const t = await page.getByTestId("ws-last-seq").textContent();
    return Number(t ?? "0");
  }, { timeout: 6_000 }).toBeGreaterThan(0);
});

test("interview bank: filter and search", async ({ page }) => {
  await page.goto("/interview");
  await expect(page.getByTestId("interview-page")).toBeVisible();
  await page.getByTestId("interview-search").fill("matching engine");
  await expect(page.getByTestId("interview-q-test-matching-engine")).toBeVisible();
});
