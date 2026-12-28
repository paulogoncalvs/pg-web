import { expect, test } from "@playwright/test";

const POST_URL = "/blog/one-visual-language/";
const POST_IMAGE = "https://www.paulogoncalves.dev/assets/img/og/en/one-visual-language.png";
const HOME_IMAGE = "https://www.paulogoncalves.dev/assets/img/og-image.jpg";

const openDrawer = async (page: import("@playwright/test").Page): Promise<void> => {
  await page.locator('header button[aria-controls="side-drawer-panel"]').click();
  await expect(page.locator("#side-drawer-panel")).toBeVisible();
};

test.describe("HEAD METADATA", () => {
  test("keeps one social image and swaps structured data on client navigation", async ({
    page,
  }) => {
    await page.goto(POST_URL, { waitUntil: "networkidle" });

    const ogImage = page.locator('meta[property="og:image"]');
    await expect(ogImage).toHaveCount(1);
    await expect(ogImage).toHaveAttribute("content", POST_IMAGE);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://www.paulogoncalves.dev/blog/one-visual-language/",
    );
    const postSchema = await page.locator('script[type="application/ld+json"]').textContent();
    expect(postSchema).toContain("BlogPosting");

    await openDrawer(page);
    await page.getByRole("link", { name: "Homepage", exact: true }).click();
    await expect(page).toHaveURL("/");

    await expect(ogImage).toHaveCount(1);
    await expect(ogImage).toHaveAttribute("content", HOME_IMAGE);
    await expect(page.locator('meta[property="article:published_time"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://www.paulogoncalves.dev/",
    );
    const homeSchema = await page.locator('script[type="application/ld+json"]').textContent();
    expect(homeSchema).toContain('"@type":"WebPage"');
    expect(homeSchema).not.toContain('"@type":"BlogPosting"');

    await openDrawer(page);
    await page.getByRole("link", { name: "Blog", exact: true }).click();
    await expect(page).toHaveURL("/blog/");

    await page.locator(`a[href="${POST_URL}"]`).first().click();
    await expect(page).toHaveURL(POST_URL);

    await expect(ogImage).toHaveCount(1);
    await expect(ogImage).toHaveAttribute("content", POST_IMAGE);
    const finalSchema = await page.locator('script[type="application/ld+json"]').textContent();
    expect(finalSchema).toContain("BlogPosting");

    await openDrawer(page);
    const panel = page.locator("#side-drawer-panel");
    await panel.locator("label").first().click();
    await panel.getByRole("option", { name: "Português" }).click();
    await expect(page).toHaveURL("/pt/blog/one-visual-language/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt");

    await expect(ogImage).toHaveCount(1);
    await expect(ogImage).toHaveAttribute(
      "content",
      "https://www.paulogoncalves.dev/assets/img/og/pt/one-visual-language.png",
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute("content", "pt_PT");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      "https://www.paulogoncalves.dev/pt/blog/one-visual-language/",
    );
    const localizedSchema = await page.locator('script[type="application/ld+json"]').textContent();
    expect(localizedSchema).toContain('"@type":"BlogPosting"');
    expect(localizedSchema).toContain('"inLanguage":"pt-PT"');
  });
});
