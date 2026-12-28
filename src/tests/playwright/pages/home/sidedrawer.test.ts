import { expect, test } from "@playwright/test";

import { Language } from "@/modules/language";
import { BasePage } from "@/tests/playwright/utils/basePage";

test.describe("HOMEPAGE WITH SIDEDRAWER OPEN", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.clock.setFixedTime(new Date("2026-01-01T00:00:00Z"));
  });

  const langs = [Language.en, Language.pt];

  for (const lang of langs) {
    test(`Home--sidedrawer-open (${lang})`, async ({ page }, testInfo) => {
      const colorScheme = testInfo.project.name.includes("dark") ? "dark" : "light";
      const testName = `Home--sidedrawer-open (${lang})`;
      const basePage = new BasePage(testName, page);
      const url = lang === Language.pt ? `/${Language.pt}/` : "/";

      await basePage.goto(url, colorScheme);
      const viewport = page.viewportSize()!;

      await page.setViewportSize({ width: viewport.width, height: 800 });
      await page.waitForTimeout(200);
      await basePage.openSideDrawer();
      await expect(page.locator("#side-drawer-panel")).toBeFocused();
      await basePage.takeScreenshot();
    });

    test(`Home--sidedrawer-keyboard (${lang})`, async ({ page }, testInfo) => {
      const colorScheme = testInfo.project.name.includes("dark") ? "dark" : "light";
      const basePage = new BasePage(`Home--sidedrawer-keyboard (${lang})`, page);
      const url = lang === Language.pt ? `/${Language.pt}/` : "/";

      await basePage.goto(url, colorScheme);

      const trigger = page.locator('header button[aria-controls="side-drawer-panel"]');
      const panel = page.locator("#side-drawer-panel");

      await trigger.focus();
      await trigger.press("Enter");

      await expect(panel).toBeVisible();
      await expect(panel).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");

      await page.keyboard.press("Escape");

      await expect(panel).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
    });

    test(`Home--sidedrawer-navigation (${lang})`, async ({ page }, testInfo) => {
      const colorScheme = testInfo.project.name.includes("dark") ? "dark" : "light";
      const basePage = new BasePage(`Home--sidedrawer-navigation (${lang})`, page);
      const homePath = lang === Language.pt ? `/${Language.pt}/` : "/";

      await basePage.goto(homePath, colorScheme);
      const historyLengthBeforeOpen = await page.evaluate(() => window.history.length);
      await basePage.openSideDrawer();

      const panel = page.locator("#side-drawer-panel");
      expect(await page.evaluate(() => window.history.length)).toBe(historyLengthBeforeOpen + 1);

      await panel.getByRole("link", { name: "Blog", exact: true }).click();

      await expect(page).toHaveURL(/\/blog\/$/);
      await expect(panel).toBeHidden();
      expect(await page.evaluate(() => window.history.length)).toBe(historyLengthBeforeOpen + 1);

      await page.goBack();

      await expect.poll(() => new URL(page.url()).pathname).toBe(homePath);
      await expect(panel).toBeHidden();
    });

    test(`Blog--sidedrawer-active (${lang})`, async ({ page }, testInfo) => {
      const colorScheme = testInfo.project.name.includes("dark") ? "dark" : "light";
      const basePage = new BasePage(`Blog--sidedrawer-active (${lang})`, page);
      const url = lang === Language.pt ? `/${Language.pt}/blog/` : "/blog/";

      await basePage.goto(url, colorScheme);
      await basePage.openSideDrawer();

      const activeLink = page.locator('#side-drawer-panel nav a[aria-current="page"]');
      await expect(activeLink).toHaveText("Blog");
      await expect(activeLink).toHaveAttribute(
        "href",
        lang === Language.pt ? `/${Language.pt}/blog/` : "/blog/",
      );
    });
  }
});
