import { expect, test } from "@playwright/test";

test("falls back to the prerendered controls when the entry module fails", async ({ page }) => {
  await page.route("**/assets/js/main.*.js", (route) => route.abort());
  await page.goto("/blog/", { waitUntil: "load" });

  const root = page.locator("html");
  await expect(root).toHaveClass(/js-error/);
  await expect(root).not.toHaveClass(/app-ready/);
  await expect(page.locator("[data-js-enhancement]:visible")).toHaveCount(0);
  await expect(
    page.locator("footer label[for='popup-tog-source-code']").filter({ hasText: "Source Code" }),
  ).toBeVisible();
  await expect(page.locator("footer button[aria-controls='dialog-source-code']")).toBeHidden();
  await expect(page.locator("header label[for='sd-tog']")).toBeVisible();
  await expect(page.locator("header button[aria-controls='side-drawer-panel']")).toBeHidden();
});
