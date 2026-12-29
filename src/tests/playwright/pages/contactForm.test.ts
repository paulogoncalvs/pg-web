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

const fillForm = async (page: Page): Promise<void> => {
  await page.getByLabel("First name").fill("Ada");
  await page.getByLabel("Last name").fill("Lovelace");
  await page.getByLabel("E-mail").fill("ada@example.com");
  await page.getByLabel("Message").fill("A message long enough to pass validation.");
};

test.describe("CONTACT FORM", () => {
  test("leads with the form and gives it the wider column on desktop", async ({ page }) => {
    await page.goto("/contact/", { waitUntil: "networkidle" });

    const layout = await page.evaluate(() => {
      const form = document.querySelector(".surface-panel")?.getBoundingClientRect();
      const details = document.querySelector("aside.surface-card")?.getBoundingClientRect();

      if (!form || !details) {
        return null;
      }

      return {
        sideBySide: Math.abs(form.top - details.top) < 1,
        stacked: form.bottom <= details.top + 1,
        formFirst: form.top <= details.top,
        formWider: form.width > details.width,
      };
    });

    expect(layout).not.toBeNull();
    expect(layout?.formFirst).toBe(true);
    if (layout?.sideBySide) {
      expect(layout.formWider).toBe(true);
    } else {
      expect(layout?.stacked).toBe(true);
    }
  });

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

    await fillForm(page);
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

    await fillForm(page);
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByRole("alert").filter({ hasText: "Server unavailable" })).toBeVisible();
    await expect(page.getByLabel("Message")).toHaveValue(
      "A message long enough to pass validation.",
    );
  });

  test("clears a previous success and handles a non-object error body on retry", async ({
    page,
  }) => {
    await mockRecaptcha(page);

    let attempt = 0;
    await page.route("**/api/send/", async (route) => {
      attempt += 1;
      await route.fulfill({
        status: attempt === 1 ? 200 : 500,
        contentType: "application/json",
        body: attempt === 1 ? JSON.stringify({ ok: true }) : "null",
      });
    });

    await page.goto("/contact/", { waitUntil: "networkidle" });

    await fillForm(page);
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "Hi Ada Lovelace! Your message has been sent" }),
    ).toBeVisible();

    await fillForm(page);
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Failed to send message" }),
    ).toBeVisible();
    await expect(page.getByText("Hi Ada Lovelace!")).toHaveCount(0);
    await expect(page.getByText(/Cannot read properties/)).toHaveCount(0);
  });

  test("shows the localized error when the request fails", async ({ page }) => {
    await mockRecaptcha(page);
    await page.route("**/api/send/", async (route) => {
      await route.abort();
    });

    await page.goto("/contact/", { waitUntil: "networkidle" });

    await fillForm(page);
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(
      page.getByRole("alert").filter({ hasText: "Failed to send message" }),
    ).toBeVisible();
    await expect(page.getByText("Failed to fetch")).toHaveCount(0);
  });
});
