import { expect, test } from "@playwright/test";

import { evaluate, thredup, thredupVerdicts } from "../src/content/tools/it-bet-evaluator";

const PATH = "/tools/thredup-it-strategy";

test.describe("ThredUp IT strategy case study", () => {
  test("shows the team's full report with our call on every initiative", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("thredup-intro")).toBeVisible();
    await expect(page.getByTestId("heatmap")).toBeVisible();
    await expect(page.getByTestId("ibe-flag")).toHaveCount(evaluate(thredup).length);

    const cards = page.getByTestId("ibe-card");
    await expect(cards).toHaveCount(thredup.initiatives.length);
    for (const [i, verdict] of thredupVerdicts.entries()) {
      await expect(cards.nth(i)).toContainText(verdict);
    }

    // Read-only: no inputs on the case study.
    await expect(page.getByTestId("ibe-company")).toHaveCount(0);
  });

  test("hands off to the evaluator on the ThredUp example", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("thredup-open-tool").click();
    await expect(page).toHaveURL(/\/tools\/it-bet-evaluator\?preset=thredup$/);
    await expect(page.getByTestId("ibe-company")).toHaveValue("ThredUp");
  });

  test("exports the heatmap as a PNG", async ({ page }) => {
    await page.goto(PATH);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("ibe-png").click()]);
    expect(download.suggestedFilename()).toBe("thredup-it-alignment.png");
  });
});
