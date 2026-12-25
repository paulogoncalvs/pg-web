import { type Page, expect } from "@playwright/test";

import { stripEmojis, stripHashes } from "./index";

const SNAPSHOT_STYLES = `*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;scroll-behavior:auto!important;}.content-auto{content-visibility:visible!important;}`;

/* Stagger delays depend on how IntersectionObserver batches entries, which is
   timing-dependent; normalize them so HTML snapshots stay deterministic. */
const REVEAL_DELAY = /--delay:\s*\d+ms/g;

export class BasePage {
  private readonly page: Page;
  private readonly pageName: string;

  constructor(pageName: string, page: Page) {
    this.page = page;
    this.pageName = pageName;
  }

  public async goto(url: string, colorScheme: "dark" | "light"): Promise<void> {
    await this.page.context().clearCookies();

    await this.page.addInitScript((theme) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("color-theme", theme);
    }, colorScheme);

    await this.page.goto(url, { waitUntil: "networkidle" });
    await this.page.waitForSelector("header", { timeout: 10_000 });
    await this.page.evaluate(() => document.fonts.ready);
    await this.page.emulateMedia({ reducedMotion: "reduce" });
    await this.page.evaluate((css) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }, SNAPSHOT_STYLES);

    const viewport = this.page.viewportSize()!;
    const measureHeight = () =>
      this.page.evaluate(() =>
        Math.max(document.documentElement.scrollHeight, document.body.scrollHeight),
      );

    const height = await measureHeight();
    await this.page.setViewportSize({ height, width: viewport.width });
    await this.page.waitForTimeout(150);

    const settledHeight = await measureHeight();
    if (settledHeight !== height) {
      await this.page.setViewportSize({ height: settledHeight, width: viewport.width });
      await this.page.waitForTimeout(150);
    }

    await this.page.waitForFunction(
      () =>
        Array.from(document.images)
          .filter((image) => image.getClientRects().length > 0)
          .every((image) => image.complete && !image.currentSrc.startsWith("data:")),
      undefined,
      { timeout: 5_000 },
    );

    await this.page.waitForTimeout(200);
  }

  public async takeSnapshot(): Promise<void> {
    const html = (await this.page.content()).replace(REVEAL_DELAY, "--delay: 0ms");
    await expect(stripEmojis(stripHashes(html))).toMatchSnapshot(`${this.pageName}.snap`);
  }

  public async takeScreenshot(): Promise<void> {
    await expect(this.page).toHaveScreenshot(`${this.pageName}.png`, {
      animations: "disabled",
      maxDiffPixels: 100,
    });
  }

  public async openSideDrawer(): Promise<void> {
    await this.page.locator('header button[aria-controls="side-drawer-panel"]').click();
    await this.page.mouse.move(0, 0);
    await expect(this.page.locator("#side-drawer-panel")).toBeVisible();
    await this.page.waitForTimeout(200);

    await this.page.evaluate(() => {
      const summary = document.querySelector("#side-drawer-panel summary") as HTMLElement | null;
      if (summary) {
        summary.click();
      }
    });
    await this.page.waitForTimeout(200);
  }
}
