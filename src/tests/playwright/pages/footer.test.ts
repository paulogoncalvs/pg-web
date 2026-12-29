import { expect, test } from "@playwright/test";

test("opens and closes a footer popup with the keyboard", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });

  const trigger = page.locator('footer button[aria-controls="dialog-source-code"]');
  const dialog = page.locator("#dialog-source-code");

  await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
  await trigger.focus();
  await page.keyboard.press("Enter");

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("keeps the footer clear of the cookie consent bar at the bottom of the page", async ({
  page,
}) => {
  await page.goto("/contact/", { waitUntil: "networkidle" });

  const consentBar = page.locator(".cookie-consent-bar");
  await expect(consentBar).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  await expect
    .poll(async () =>
      page.evaluate(() => {
        const bar = document.querySelector(".cookie-consent-bar");
        const notice = document.querySelector('footer button[aria-controls="dialog-recaptcha"]');

        if (!bar || !notice) {
          return true;
        }

        return notice.getBoundingClientRect().bottom > bar.getBoundingClientRect().top;
      }),
    )
    .toBe(false);
});
