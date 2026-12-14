import { expect, test } from "@playwright/test";

import { evaluate, thredup, thredupVerdicts } from "../src/content/tools/it-bet-evaluator";

const PATH = "/tools/thredup-it-strategy";

test.describe("ThredUp IT strategy case study", () => {
  test("leads with our call on every initiative, then the report", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("thredup-intro")).toBeVisible();

    const calls = page.getByTestId("thredup-call");
    await expect(calls).toHaveCount(thredup.initiatives.length);
    for (const [i, { call, note }] of thredupVerdicts.entries()) {
      await expect(calls.nth(i)).toHaveAttribute("data-call", call);
      await expect(calls.nth(i)).toContainText(thredup.initiatives[i]);
      await expect(calls.nth(i)).toContainText(note);
    }

    await expect(page.getByTestId("heatmap")).toBeVisible();
    await expect(page.getByTestId("ibe-card")).toHaveCount(thredup.initiatives.length);

    // Read-only: no inputs, no export, no separate red-flag list.
    await expect(page.getByTestId("ibe-company")).toHaveCount(0);
    await expect(page.getByTestId("ibe-png")).toHaveCount(0);
    await expect(page.getByTestId("ibe-flags")).toHaveCount(0);
  });

  test("keeps every bet's red flags, inside its collapsed details", async ({ page }) => {
    await page.goto(PATH);
    // Decision flags have no bet; the ownership list marks those as unclear.
    const betFlags = evaluate(thredup).filter((f) => thredup.initiatives.includes(f.subject));
    const flags = page.getByTestId("ibe-flag");
    await expect(flags).toHaveCount(betFlags.length);
    await expect(flags.first()).toBeHidden();

    const flagged = page.getByTestId("ibe-card").filter({ has: page.getByTestId("ibe-card-flags") }).first();
    await flagged.getByTestId("ibe-card-details").locator("summary").click();
    await expect(flagged.getByTestId("ibe-flag").first()).toBeVisible();
  });

  test("hands off to the evaluator on the ThredUp example", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("thredup-open-tool").click();
    await expect(page).toHaveURL(/\/tools\/it-bet-evaluator\?preset=thredup$/);
    await expect(page.getByTestId("ibe-company")).toHaveValue("ThredUp");
  });
});
