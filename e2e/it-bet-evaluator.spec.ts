import { expect, test } from "@playwright/test";

import { evaluate, thredup } from "../src/content/tools/it-bet-evaluator";

const PATH = "/tools/it-bet-evaluator";

test.describe("CIO Question Builder", () => {
  test("opens as a tool: inputs showing, ThredUp loaded as the example", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("ibe-company")).toHaveValue("ThredUp");
    await expect(page.getByTestId("ibe-preset-note")).toBeVisible();
    await expect(page.getByTestId("heatmap")).toBeVisible();
    await expect(page.getByTestId("ibe-flag")).toHaveCount(evaluate(thredup).length);
    await expect(page.getByTestId("ibe-card")).toHaveCount(thredup.initiatives.length);
    // The team's verdicts belong to the case study, not the tool.
    await expect(page.getByTestId("ibe-card").first()).not.toContainText("Our call");
  });

  test("links to the case study, and the case study's links preload a preset", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("ibe-preset-note").getByRole("link").click();
    await expect(page).toHaveURL(/\/tools\/thredup-it-strategy$/);

    await page.goto(`${PATH}?preset=blank`);
    await expect(page.getByTestId("ibe-company")).toHaveValue("");
    await expect(page.getByTestId("ibe-try")).toHaveAttribute("aria-pressed", "true");
  });

  test("quick mode: name a company, rate the grid, see the gaps", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("ibe-try").click();
    await page.getByTestId("ibe-company").fill("Acme");
    for (const [i, name] of ["Grow online sales", "Cut support costs", "Enter Canada"].entries()) await page.getByTestId(`ibe-goal-${i}`).fill(name);
    for (const [i, name] of ["New storefront", "Support chatbot", "Data warehouse"].entries()) await page.getByTestId(`ibe-initiative-${i}`).fill(name);
    await page.getByTestId("ibe-rate-0-0").selectOption("3");
    await page.getByTestId("ibe-rate-1-1").selectOption("2");

    await expect(page.getByTestId("ibe-report-company")).toHaveText("Acme");
    await expect(page.getByTestId("ibe-gaps")).toContainText("Enter Canada");
    await expect(page.getByTestId("ibe-gaps")).toContainText("Data warehouse");
    await expect(page.locator('[data-rule="unsupported-goal"]')).toHaveCount(1);
    await expect(page.locator('[data-rule="orphan-initiative"]')).toHaveCount(1);
  });

  test("a lens can be started, answered and skipped on its own", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("ibe-try").click();
    await page.getByTestId("ibe-start-ownership").click();
    await expect(page.locator('[data-rule="decision-unclear"]')).toHaveCount(6);
    await page.getByTestId("ibe-owner-0").selectOption("it-alone");
    await expect(page.locator('[data-rule="decision-it-alone"]')).toHaveCount(1);
    await page.getByTestId("ibe-skip-ownership").click();
    await expect(page.locator('[data-rule^="decision-"]')).toHaveCount(0);
  });

  test("a share link restores the exact state, and a broken one says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(PATH);
    await page.getByTestId("ibe-try").click();
    await page.getByTestId("ibe-company").fill("Shared Co");
    await page.getByTestId("ibe-share").click();
    await expect(page.getByTestId("ibe-notice")).toBeVisible();
    const url = page.url();
    expect(url).toContain("#s=");

    const fresh = await context.newPage();
    await fresh.goto(url);
    await expect(fresh.getByTestId("ibe-report-company")).toHaveText("Shared Co");

    await fresh.goto(`${PATH}#s=not-a-real-state`);
    await fresh.reload();
    await expect(fresh.getByTestId("ibe-notice")).toContainText("share link looks broken");
    await expect(fresh.getByTestId("ibe-report-company")).toHaveText("ThredUp");
  });

  test("exports the heatmap as a PNG", async ({ page }) => {
    await page.goto(PATH);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("ibe-png").click()]);
    expect(download.suggestedFilename()).toBe("thredup-it-alignment.png");
  });
});
