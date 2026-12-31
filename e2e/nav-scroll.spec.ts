// The regression this file exists for: the header is sticky, and on client
// navigation Next scrolls the new page into view with scrollIntoView(). With
// no scroll-padding-top on <html>, that put the top of the page under the
// header, hiding the top of the /tools h1. Fixed in globals.css.

import { expect, test } from "@playwright/test";

test.describe("nav scroll position", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("Coursework nav link from a scrolled page shows the whole h1", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));

    await page.getByTestId("nav-tools").click();
    await expect(page).toHaveURL(/\/tools$/);
    await expect(page.getByTestId("page-tools")).toBeVisible();

    // scroll-behavior is smooth, so wait for scrolling to settle.
    await expect
      .poll(async () =>
        page.evaluate(() => {
          const header = document.querySelector("header")!.getBoundingClientRect().bottom;
          const h1 = document.querySelector("h1")!.getBoundingClientRect().top;
          return h1 >= header;
        }),
      )
      .toBe(true);
  });
});
