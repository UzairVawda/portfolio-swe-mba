import { expect, test } from "@playwright/test";

import { analyze, decompose, preset } from "../src/content/tools/normalization-checker";

const PATH = "/tools/normalization-checker";

test.describe("Normalization checker", () => {
  test("opens on the Property draft with a finished result", async ({ page }) => {
    const response = await page.goto(PATH);
    expect(response?.ok()).toBe(true);
    await expect(page.getByTestId("page-class-tool")).toBeVisible();
    await expect(page.getByTestId("nc-preset-property")).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByTestId("nc-form")).toHaveText("Highest normal form: 2NF");
    await expect(page.getByTestId("nc-violation")).toHaveCount(analyze(preset("property").table).violations.length);
    await expect(page.getByTestId("nc-split-table")).toHaveCount(decompose(preset("property").table).tables.length);
  });

  test("the Unit table is BCNF and says a second key is fine", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("nc-preset-unit").click();
    await expect(page.getByTestId("nc-form")).toHaveText("In BCNF");
    await expect(page.getByTestId("nc-several-keys")).toBeVisible();
    await expect(page.getByTestId("nc-split")).toHaveCount(0);
  });

  test("the caseworker split shows the trade-off", async ({ page }) => {
    await page.goto(`${PATH}?preset=caseworker`);
    await expect(page.getByTestId("nc-form")).toHaveText("Highest normal form: 3NF");
    await expect(page.getByTestId("nc-lost")).toContainText("TenantID, Program → Caseworker");
  });

  test("build a table from blank: columns, one dependency, a partial-key violation", async ({ page }) => {
    await page.goto(PATH);
    await page.getByTestId("nc-preset-blank").click();
    for (const c of ["OrderID", "ProductID", "Qty", "ProductName"]) {
      await page.getByTestId("nc-column-input").fill(c);
      await page.getByTestId("nc-column-input").press("Enter");
    }
    await expect(page.getByTestId("nc-columns").locator("li")).toHaveCount(4);

    await page.getByTestId("nc-add-dep").click();
    await page.getByTestId("nc-lhs-0").locator('[data-column="OrderID"]').click();
    await page.getByTestId("nc-lhs-0").locator('[data-column="ProductID"]').click();
    await page.getByTestId("nc-rhs-0").locator('[data-column="Qty"]').click();
    await page.getByTestId("nc-add-dep").click();
    await page.getByTestId("nc-lhs-1").locator('[data-column="ProductID"]').click();
    await page.getByTestId("nc-rhs-1").locator('[data-column="ProductName"]').click();

    await expect(page.getByTestId("nc-form")).toHaveText("Highest normal form: 1NF");
    await expect(page.locator('[data-testid="nc-violation"][data-kind="partial"]')).toHaveCount(1);
    await expect(page.getByTestId("nc-split-table")).toHaveCount(2);
  });

  test("a share link restores the table, and a broken one says so", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`${PATH}?preset=ledger`);
    await page.getByTestId("nc-share").click();
    await expect(page.getByTestId("nc-notice")).toBeVisible();
    const url = page.url();
    expect(url).toContain("#s=");

    const fresh = await context.newPage();
    await fresh.goto(url);
    await expect(fresh.getByTestId("nc-form")).toHaveText("Highest normal form: 1NF");

    await fresh.goto(`${PATH}#s=garbage`);
    await fresh.reload();
    await expect(fresh.getByTestId("nc-notice")).toContainText("share link looks broken");
  });

  test("the housing case study hands off to the checker", async ({ page }) => {
    await page.goto("/tools/affordable-housing-db");
    await page.getByTestId("housing-open-checker").click();
    await expect(page).toHaveURL(/normalization-checker\?preset=property$/);
    await expect(page.getByTestId("nc-preset-property")).toHaveAttribute("aria-pressed", "true");
  });

  test("offers the result as a PDF", async ({ page }) => {
    await page.goto(PATH);
    await expect(page.getByTestId("nc-pdf")).toBeEnabled();
  });
});
