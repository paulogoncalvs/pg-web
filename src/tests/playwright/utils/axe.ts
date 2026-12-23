import type { AxeResults } from "axe-core";

import { expect, type Page } from "@playwright/test";
import axe from "axe-core";

interface ViolationSummary {
  id: string;
  impact?: string | null;
  help: string;
  nodes: string[];
}

/* Runs axe inside the real browser so contrast, hydration, and focus states
   are covered; jsdom checks cannot see those. */
export const expectNoA11yViolations = async (page: Page): Promise<void> => {
  await page.addScriptTag({ content: axe.source });

  const results = (await page.evaluate(async () => {
    const axeGlobal = (
      window as Window & {
        axe?: { run: (context: Document) => Promise<AxeResults> };
      }
    ).axe;

    if (!axeGlobal) {
      throw new Error("axe-core was not injected");
    }

    return axeGlobal.run(document);
  })) as AxeResults;

  const violations: ViolationSummary[] = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));

  expect(violations).toEqual([]);
};
