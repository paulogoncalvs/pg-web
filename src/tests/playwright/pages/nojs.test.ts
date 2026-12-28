import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, reducedMotion: "no-preference" });

test("renders static, fully visible content without JavaScript", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const state = await page.evaluate(() => {
    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".op-low"));
    const cookieBanner = document.querySelector<HTMLElement>(".cookie-consent-bar");
    const experienceImages = Array.from(
      document.querySelectorAll<HTMLImageElement>("#experience img"),
    );

    return {
      hasJsClass: document.documentElement.classList.contains("js"),
      allRevealsVisible: reveals.every((element) => getComputedStyle(element).opacity === "1"),
      anyRevealAnimated: reveals.some(
        (element) => getComputedStyle(element).animationName !== "none",
      ),
      cookieBannerDisplay: cookieBanner ? getComputedStyle(cookieBanner).display : null,
      experienceImageCount: experienceImages.length,
      allExperienceImagesHaveRealSources: experienceImages.every((image) => {
        const src = image.getAttribute("src") ?? "";
        return src.length > 0 && !src.startsWith("data:");
      }),
    };
  });

  expect(state.hasJsClass).toBe(false);
  expect(state.allRevealsVisible).toBe(true);
  expect(state.anyRevealAnimated).toBe(false);
  expect(state.cookieBannerDisplay === null || state.cookieBannerDisplay === "none").toBe(true);
  expect(state.experienceImageCount).toBeGreaterThan(0);
  expect(state.allExperienceImagesHaveRealSources).toBe(true);
});

test("opens and closes a footer popup without JavaScript", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const dialog = page.locator("#dialog-source-code");
  const controller = page
    .locator('footer label[for="popup-tog-source-code"]')
    .filter({ hasText: "Source Code" });

  await expect(dialog).toBeHidden();
  await controller.click();
  await expect(dialog).toBeVisible();
  await page.locator('#dialog-source-code label[for="popup-tog-source-code"]').click();
  await expect(dialog).toBeHidden();
});

test("opens and closes the side drawer without JavaScript", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });

  const panel = page.locator("#side-drawer-panel");
  const backdrop = page.locator("#side-drawer > .drawer-nojs-control");

  await expect(backdrop).toBeHidden();

  await page.locator('header label[for="sd-tog"]').click();
  await expect(panel).toBeVisible();
  await expect(backdrop).toBeVisible();
  await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

  await backdrop.locator("label").click({ position: { x: 5, y: 5 } });
  await expect(panel).toBeHidden();
  await expect(backdrop).toBeHidden();

  await page.locator('header label[for="sd-tog"]').click();
  await expect(panel).toBeVisible();

  await page.locator("#side-drawer-panel label[for='sd-tog']").click();
  await expect(panel).toBeHidden();
  await expect(page.locator("body")).toHaveCSS("overflow", "visible");
});
