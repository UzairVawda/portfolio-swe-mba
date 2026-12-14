import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { columns, presets } from "../src/content/tools/affordable-housing-db";

const PATH = "/tools/affordable-housing-db";

test.describe("Affordable housing DB explorer", () => {
  test("opens on the diagram with all 13 tables, and a table opens its detail", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    for (const name of Object.keys(columns)) await expect(page.getByTestId(`erd-table-${name}`)).toBeVisible();

    await expect(page.getByTestId("erd-decision")).toBeVisible();
    await page.getByTestId("erd-table-Lease").click();
    await expect(page.getByTestId("erd-panel")).toContainText("FK → Unit");
    await expect(page.getByTestId("erd-panel")).toContainText("every lease is for one unit");
  });

  test("exports the diagram as a PNG", async ({ page }) => {
    await page.goto(PATH);
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("erd-export").click()]);
    expect(download.suggestedFilename()).toBe("affordable-housing-erd.png");
  });

  test("steps through every normal form", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("tab-normalize").click();
    const next = page.getByTestId("nf-next");
    for (let i = 0; i < 4; i++) await next.click();
    await expect(next).toBeDisabled();
    await expect(page.getByTestId("nf-lesson")).toContainText("candidate key");
  });

  test("loads sql.js only on the Ask tab, runs a preset, the integrity demo and CSV export", async ({ page }) => {
    const wasm: string[] = [];
    page.on("request", (req) => req.url().endsWith(".wasm") && wasm.push(req.url()));

    await page.goto(PATH);
    await page.getByTestId("tab-normalize").click();
    expect(wasm).toEqual([]);

    await page.getByTestId("tab-ask").click();
    await expect(page.getByTestId("ask")).toBeVisible();
    expect(wasm.some((u) => u.endsWith("/sqljs/sql-wasm.wasm"))).toBe(true);

    const preset = presets.find((p) => p.id === "unpaid-december")!;
    await page.getByTestId(`preset-${preset.id}`).click();
    await expect(page.getByTestId("ask-count")).toHaveText(`${preset.expectedRows} rows`);

    const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("csv-export").click()]);
    const csv = await readFile((await download.path())!, "utf8");
    expect(csv.split("\r\n")).toHaveLength(preset.expectedRows + 1);

    await page.getByTestId("integrity-demo").click();
    await expect(page.getByTestId("ask-error")).toContainText("FOREIGN KEY constraint failed");
  });

  test("runs free SQL against an in-memory copy that Reset restores", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("tab-ask").click();
    await page.getByText("Write your own SQL").click();
    const box = page.getByTestId("free-sql");

    await box.fill("DELETE FROM RentPayment;");
    await page.getByTestId("free-run").click();
    await box.fill("SELECT COUNT(*) AS n FROM RentPayment;");
    await page.getByTestId("free-run").click();
    await expect(page.getByTestId("ask-table")).toContainText("0");

    await page.getByTestId("reset").click();
    await page.getByTestId("free-run").click();
    await expect(page.getByTestId("ask-table")).toContainText("150");
  });
});
