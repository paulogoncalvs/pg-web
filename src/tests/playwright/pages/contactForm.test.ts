import type { Page } from "@playwright/test";

import { expect, test } from "@playwright/test";

const mockRecaptcha = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    window.grecaptcha = {
      ready: (callback) => callback(),
      execute: () => Promise.resolve("test-token"),
      render: () => "test-widget",
      reset: () => undefined,
    };
  });
};

test.describe("CONTACT FORM", () => {
  test("submits a valid message through the mocked API", async ({ page }) => {
    await mockRecaptcha(page);

    let payload: Record<string, string> | undefined;
    await page.route("**/api/send/", async (route) => {
      payload = route.request().postDataJSON() as Record<string, string>;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ok: true }),
      });
    });

    await page.goto("/contact/", { waitUntil: "networkidle" });

    await page.getByLabel("First name").fill("Ada");
    await page.getByLabel("Last name").fill("Lovelace");
    await page.getByLabel("E-mail").fill("ada@example.com");
    await page.getByLabel("Message").fill("A message long enough to pass validation.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Hi Ada Lovelace! Your message has been sent" }),
    ).toBeVisible();
    expect(payload?.recaptchaToken).toBe("test-token");
    expect(payload?.message).toBe("A message long enough to pass validation.");
  });

  test("shows the server error without losing the form", async ({ page }) => {
    await mockRecaptcha(page);

    await page.route("**/api/send/", async (route) => {
      await route.fulfill({
        status: 500,
        contentType: "application/json",
        body: JSON.stringify({ error: "Server unavailable" }),
      });
    });

    await page.goto("/contact/", { waitUntil: "networkidle" });

    await page.getByLabel("First name").fill("Ada");
    await page.getByLabel("Last name").fill("Lovelace");
    await page.getByLabel("E-mail").fill("ada@example.com");
    await page.getByLabel("Message").fill("A message long enough to pass validation.");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByRole("alert").filter({ hasText: "Server unavailable" })).toBeVisible();
    await expect(page.getByLabel("Message")).toHaveValue(
      "A message long enough to pass validation.",
    );
  });
});
