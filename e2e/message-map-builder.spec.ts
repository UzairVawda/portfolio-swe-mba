import { expect, test } from "@playwright/test";

import { check, preset } from "../src/content/tools/message-map-builder";

const PATH = "/tools/message-map-builder";

test.describe("Message map builder", () => {
  test("opens on the finished Sunnylake map with every check passing", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("mm-diagram")).toBeVisible();
    const total = check(preset("sunnylake").map).length;
    await expect(page.getByTestId("mm-check-score")).toHaveText(`${total} of ${total} passing`);
    await expect(page.getByTestId("mm-crisis-toggle")).toHaveAttribute("aria-pressed", "true");
  });

  test("each preset loads in one click; talking points put the bottom line first", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("mm-preset-nvidia").click();
    await expect(page.getByTestId("mm-crisis-toggle")).toHaveAttribute("aria-pressed", "false");
    await expect(page.getByTestId("mm-nvidia-link")).toBeVisible();
    await page.getByTestId("mm-view-points").click();
    const points = page.getByTestId("mm-talking-points");
    await expect(points).toContainText(preset("nvidia").map.core);
    await expect(points.locator("p").nth(2)).toHaveText("Bottom line");
  });

  test("checks fire and clear as a blank map is built", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("mm-preset-blank").click();
    await expect(page.getByTestId("mm-check-bottom-line-first")).toHaveAttribute("data-passed", "false");

    await page.getByTestId("mm-core").fill("As you know, we should leverage the new pricing plan to grow revenue.");
    await expect(page.getByTestId("mm-check-bottom-line-first")).toContainText("as you know");
    await expect(page.getByTestId("mm-check-jargon")).toContainText("leverage");

    await page.getByTestId("mm-core").fill("The new pricing plan grows revenue this year.");
    await expect(page.getByTestId("mm-check-bottom-line-first")).toHaveAttribute("data-passed", "true");
    await expect(page.getByTestId("mm-check-jargon")).toHaveAttribute("data-passed", "true");
    await expect(page.getByTestId("mm-word-count")).toHaveText("8 / 25 words");
  });

  test("crisis mode adds and removes its sections and checks", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("mm-preset-nvidia").click();
    await expect(page.getByTestId("mm-check-crisis-one-voice")).toHaveCount(0);
    await page.getByTestId("mm-crisis-toggle").click();
    await page.getByText("Build or edit the map").click();
    await expect(page.getByTestId("mm-crisis-editor")).toBeVisible();
    await expect(page.getByTestId("mm-check-crisis-one-voice")).toHaveAttribute("data-passed", "false");
    await page.getByTestId("mm-crisis-toggle").click();
    await expect(page.getByTestId("mm-crisis-editor")).toHaveCount(0);
    await expect(page.getByTestId("mm-check-crisis-one-voice")).toHaveCount(0);
  });

  test("opens on a preset from a sibling page's link", async ({ page }) => {
    await page.goto("/tools/nvidia-earnings-narrative");
    await page.getByTestId("nvda-message-map").click();
    await expect(page).toHaveURL(/preset=nvidia/);
    await expect(page.getByTestId("mm-preset-nvidia")).toHaveAttribute("aria-pressed", "true");
  });

  test("exports the map as a PNG and restores a share link", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(PATH);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("mm-png").click()]);
    expect(download.suggestedFilename()).toBe("sunnylake-hospital-first-media-briefing-message-map.png");

    await page.getByTestId("mm-preset-blank").click();
    await page.getByTestId("mm-core").fill("Shared core message.");
    await page.getByTestId("mm-share").click();
    const fresh = await context.newPage();
    await fresh.goto(page.url());
    await expect(fresh.getByTestId("mm-view-map")).toBeVisible();
    await expect(fresh.getByTestId("mm-diagram")).toContainText("Shared core message.");
  });
});
