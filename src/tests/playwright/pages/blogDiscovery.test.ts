import { expect, test } from "@playwright/test";

test.describe("BLOG DISCOVERY", () => {
  test("filters the list from the build-time search index", async ({ page }) => {
    await page.goto("/blog/", { waitUntil: "networkidle" });

    const search = page.getByRole("searchbox", { name: "Search posts" });
    const status = page.getByRole("status");
    const results = page.locator("#blog-results");

    await expect(search).toBeVisible();

    const indexResponse = page.waitForResponse(
      (response) => response.url().endsWith("/blog-search.json") && response.ok(),
    );

    await search.fill("footer subtracts");
    await indexResponse;

    await expect(page).toHaveURL(/q=footer(?:\+|%20)subtracts/);
    await expect(status).toHaveText("1 post found");
    await expect(results.locator("article")).toHaveCount(1);
    await expect(results).toContainText("One Visual Language for the Whole Site");

    await page.getByRole("search").getByRole("button", { name: "Clear search" }).click();

    await expect(search).toHaveValue("");
    await expect(status).toHaveText("");
    await expect(page).not.toHaveURL(/q=/);
    await expect(results.locator("article")).toHaveCount(6);
  });

  test("keeps tag and sort filters while searching", async ({ page }) => {
    await page.goto("/blog/", { waitUntil: "networkidle" });

    const search = page.getByRole("searchbox", { name: "Search posts" });
    const sortGroup = page.getByRole("group", { name: "Sort by" });
    const tagGroup = page.getByRole("group", { name: "Filter by tag" });
    const results = page.locator("#blog-results article h2");

    await search.fill("performance");

    await expect(page.getByRole("status")).toHaveText("10 posts found");
    await expect(sortGroup.getByRole("link", { name: "Relevance" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    await expect(results).toHaveText([
      "A Design Pass with DeepSeek V4.1 Flash",
      "Migrating from Webpack to Vite",
      "The Audit Pass a Static Site Needs",
      "Trust and Discovery on a Static Blog",
      "Static-First Code Splitting",
      "My Website Tech Stack",
    ]);

    await sortGroup.getByRole("link", { name: "Oldest" }).click();

    await expect(page).toHaveURL(/sort=oldest/);
    await expect(page).toHaveURL(/q=performance/);
    await expect(results).toHaveText([
      "Building My Blog with Preact and MDX",
      "My Website Tech Stack",
      "Migrating from Webpack to Vite",
      "Static-First Code Splitting",
      "Building This Site with a Free AI Model",
      "A Design Pass with DeepSeek V4.1 Flash",
    ]);

    await tagGroup.getByRole("link", { name: "Frontend" }).click();

    await expect(page).toHaveURL(/tag=frontend/);
    await expect(page).toHaveURL(/sort=oldest/);
    await expect(page).toHaveURL(/q=performance/);
    await expect(page.getByRole("status")).toHaveText("8 posts found");
    await expect(results).toHaveText([
      "Building My Blog with Preact and MDX",
      "My Website Tech Stack",
      "Static-First Code Splitting",
      "A Design Pass with DeepSeek V4.1 Flash",
      "Trust and Discovery on a Static Blog",
      "The Audit Pass a Static Site Needs",
    ]);

    await sortGroup.getByRole("link", { name: "Relevance" }).click();

    await expect(page).not.toHaveURL(/sort=/);
    await expect(page).toHaveURL(/tag=frontend/);
    await expect(page).toHaveURL(/q=performance/);
    await expect(results).toHaveText([
      "A Design Pass with DeepSeek V4.1 Flash",
      "The Audit Pass a Static Site Needs",
      "Trust and Discovery on a Static Blog",
      "Static-First Code Splitting",
      "My Website Tech Stack",
      "The Hardening Pass: Runtime and the Last Row",
    ]);
  });

  test("keeps the query when paginating", async ({ page }) => {
    await page.goto("/blog/?q=performance", { waitUntil: "networkidle" });

    const results = page.locator("#blog-results article h2");
    const pagination = page.getByRole("navigation", { name: "Blog pagination" });

    await expect(results).toHaveCount(6);

    await pagination.getByRole("link", { name: "Page 2" }).click();

    await expect(page).toHaveURL(/\/blog\/page\/2\/\?q=performance/);
    await expect(results).toHaveCount(4);

    await pagination.getByRole("link", { name: "Previous" }).click();

    await expect(page).toHaveURL(/\/blog\/\?q=performance/);
    await expect(results).toHaveCount(6);
  });

  test("shows an empty state for a query without matches", async ({ page }) => {
    await page.goto("/blog/", { waitUntil: "networkidle" });

    await page.getByRole("searchbox", { name: "Search posts" }).fill("zzzz");

    await expect(page.getByRole("status")).toHaveText("0 posts found");
    await expect(page.locator("#blog-results")).toContainText("No posts match “zzzz”.");
    await expect(
      page.getByRole("search").getByRole("button", { name: "Clear search" }),
    ).toBeVisible();
  });

  test("renders related posts based on shared tags", async ({ page }) => {
    await page.goto("/blog/one-visual-language/", { waitUntil: "networkidle" });

    const related = page.getByRole("region", { name: "Related posts" });

    await expect(related).toBeVisible();
    await expect(related.getByRole("link")).toHaveCount(3);
    await expect(related).toContainText("The Hardening Pass: Runtime and the Last Row");
    await expect(related).toContainText("The Mobile Pass and a New Title");
    await expect(related).toContainText("The Audit Pass a Static Site Needs");
  });

  test("clears the query when the blog list is opened again", async ({ page }) => {
    await page.goto("/blog/?q=performance", { waitUntil: "networkidle" });

    const search = page.getByRole("searchbox", { name: "Search posts" });
    const status = page.getByRole("status");
    const results = page.locator("#blog-results article");

    await expect(search).toHaveValue("performance");
    await expect(status).toHaveText("10 posts found");
    await expect(results).toHaveCount(6);

    await page.locator('header button[aria-controls="side-drawer-panel"]').click();

    const panel = page.locator("#side-drawer-panel");

    await expect(panel).toBeVisible();
    await panel.getByRole("link", { name: "Blog", exact: true }).click();

    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(search).toHaveValue("");
    await expect(status).toHaveText("");
    await expect(results).toHaveCount(6);
  });

  test("keeps the query when switching language", async ({ page }) => {
    await page.goto("/blog/?q=performance", { waitUntil: "networkidle" });

    const search = page.locator('input[type="search"]');
    const status = page.getByRole("status");

    await expect(search).toHaveValue("performance");

    const historyLengthBeforeOpen = await page.evaluate(() => window.history.length);
    await page.locator('header button[aria-controls="side-drawer-panel"]').click();

    const panel = page.locator("#side-drawer-panel");

    await expect(panel).toBeVisible();
    expect(await page.evaluate(() => window.history.length)).toBe(historyLengthBeforeOpen + 1);
    await panel.locator("label").first().click();
    await panel.getByRole("option", { name: "Português" }).click();

    await expect(page).toHaveURL(/\/pt\/blog\/\?q=performance/);
    expect(await page.evaluate(() => window.history.length)).toBe(historyLengthBeforeOpen + 1);
    await expect(search).toHaveValue("performance");
    await expect(status).toHaveText("10 artigos encontrados");
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("hides the search and filter controls and keeps the list usable", async ({ page }) => {
      await page.goto("/blog/", { waitUntil: "load" });

      const searchInput = page.locator('input[type="search"]');
      const tagLabel = page.locator("#tag-filter-label");
      const sortLabel = page.locator("#sort-filter-label");

      await expect(searchInput).toHaveCount(1);
      await expect(searchInput).toBeHidden();
      await expect(tagLabel).toHaveCount(1);
      await expect(tagLabel).toBeHidden();
      await expect(sortLabel).toHaveCount(1);
      await expect(sortLabel).toBeHidden();
      await expect(page.locator("#blog-results article")).toHaveCount(6);
    });
  });
});
