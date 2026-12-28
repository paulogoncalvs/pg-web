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
