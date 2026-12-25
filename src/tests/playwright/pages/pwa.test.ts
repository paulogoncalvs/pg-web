import { expect, test } from "@playwright/test";

test("surfaces the PWA update prompt and applies the update on demand", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  await page.evaluate(() => {
    window.dispatchEvent(new Event("pwa:need-refresh"));
  });

  const banner = page
    .getByRole("alert")
    .filter({ hasText: "A new version of the site is available." });
  await expect(banner).toBeVisible();

  await page.evaluate(() => {
    const state = window as Window & { pwaUpdateApplied?: boolean };
    state.pwaUpdateApplied = false;
    window.addEventListener("pwa:apply-update", () => {
      state.pwaUpdateApplied = true;
    });
  });

  await page.getByRole("button", { name: "Refresh" }).click();

  await expect
    .poll(() =>
      page.evaluate(() => (window as Window & { pwaUpdateApplied?: boolean }).pwaUpdateApplied),
    )
    .toBe(true);

  await page.evaluate(() => {
    window.dispatchEvent(new Event("pwa:need-refresh"));
  });
  await expect(banner).toBeVisible();
  await page.getByRole("button", { name: "Later" }).click();
  await expect(banner).toBeHidden();
});
