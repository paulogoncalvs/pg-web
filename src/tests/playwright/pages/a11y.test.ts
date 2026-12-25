import type { Page, TestInfo } from "@playwright/test";

import { expect, test } from "@playwright/test";

import { expectNoA11yViolations } from "@/tests/playwright/utils/axe";

const PATHS = [
  "/",
  "/about/",
  "/blog/",
  "/blog/one-visual-language/",
  "/contact/",
  "/privacy/",
  "/accessibility/",
  "/404/",
  "/offline/",
] as const;

const localizedPath = (path: string, lang: "en" | "pt"): string => {
  if (lang === "en") {
    return path;
  }

  return path === "/" ? "/pt/" : `/pt${path}`;
};

const setTheme = async (page: Page, testInfo: TestInfo) => {
  const colorScheme = testInfo.project.use.colorScheme === "dark" ? "dark" : "light";

  await page.addInitScript((theme) => {
    localStorage.setItem("color-theme", theme);
  }, colorScheme);
};

test.describe("ACCESSIBILITY", () => {
  for (const path of PATHS) {
    for (const lang of ["en", "pt"] as const) {
      test(`${lang} ${path} has no axe violations`, async ({ page }, testInfo) => {
        await setTheme(page, testInfo);

        await page.goto(localizedPath(path, lang), { waitUntil: "networkidle" });
        await expect(page.locator("#main-content")).toBeVisible();
        await expectNoA11yViolations(page);
      });
    }
  }

  test("the open side drawer has no axe violations", async ({ page }, testInfo) => {
    await setTheme(page, testInfo);

    await page.goto("/", { waitUntil: "networkidle" });
    await page.locator('header button[aria-controls="side-drawer-panel"]').click();
    await expect(page.locator("#side-drawer-panel")).toBeVisible();
    await expectNoA11yViolations(page);
  });

  test("the skip link is the first tab stop and focuses main content", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to content" });

    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
  });
});
