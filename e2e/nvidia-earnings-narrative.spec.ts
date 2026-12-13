import { expect, test } from "@playwright/test";

import { steps } from "../src/content/tools/nvidia-earnings-narrative";

const PATH = "/tools/nvidia-earnings-narrative";

test.describe("NVIDIA earnings narrative", () => {
  test("loads with the class frame and opens on Uzair's step", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);

    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("tool-learned")).toBeVisible();
    await expect(page.getByTestId("tool-team")).toBeVisible();

    const panel = page.getByTestId("nvda-step-panel");
    const mine = steps.find((s) => s.mine)!;
    await expect(panel.getByRole("heading", { level: 3 })).toHaveText(mine.title);
    await expect(panel.getByTestId("nvda-mine")).toBeVisible();
  });

  test("navigates the timeline by click and by arrow key", async ({ page }) => {
    await page.goto(PATH);
    const tabs = page.getByTestId("nvda-step-tab");
    await expect(tabs).toHaveCount(steps.length);

    await tabs.first().click();
    const heading = page.getByTestId("nvda-step-panel").getByRole("heading", { level: 3 });
    await expect(heading).toHaveText(steps[0].title);

    await page.keyboard.press("ArrowDown");
    await expect(heading).toHaveText(steps[1].title);
    await expect(tabs.nth(1)).toBeFocused();

    for (const link of await page.getByTestId("nvda-sources").getByRole("link").all()) {
      await expect(link).toHaveAttribute("href", /^https:\/\//);
    }
  });

  test("toggles the said-vs-reported view with a row per step", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("nvda-view-compare").click();
    await expect(page.getByTestId("nvda-compare-row")).toHaveCount(steps.length);
    await page.getByTestId("nvda-view-steps").click();
    await expect(page.getByTestId("nvda-step-panel")).toBeVisible();
  });

  test("draws the price chart and serves its own preview image", async ({ page, request }) => {
    await page.goto(PATH);
    await expect(page.getByTestId("nvda-chart").locator("svg")).toBeVisible();
    await expect(page.getByTestId("nvda-disclaimer")).toContainText("not investment advice");

    const image = await request.get(`${PATH}/opengraph-image`);
    expect(image.status()).toBe(200);
    expect(image.headers()["content-type"]).toContain("image/png");
  });
});

test.describe("NVIDIA earnings narrative on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("fits the screen without sideways scrolling", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByTestId("nvda-step-panel")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
