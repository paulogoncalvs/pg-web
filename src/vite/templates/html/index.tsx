import {
  type StructuredData,
  structuredData as defaultStructuredData,
} from "@/config/global/schema";
import { Language } from "@/modules/language";

import { escapeHtml, serializeJson } from "../../utils/html";
import { strScript } from "./scripts";

interface PageLinks {
  path?: string;
  attributes: Record<string, string>;
}

interface PageMetas {
  path?: string;
  property?: string;
  name?: string;
  attributes?: Record<string, string>;
  content?: string;
}

export interface PageProps {
  lang: string;
  url: string;
  title: string;
  sprite?: string;
  store?: PageStore;
  canonicalUrl: string;
  head?: {
    title?: string;
    metas?: Partial<PageMetas>[];
    links?: Partial<PageLinks>[];
  };
  metas?: string;
  links?: string;
  structuredData?: StructuredData;
  appHtml?: string;
}

export const HtmlTemplate = ({
  title,
  metas,
  links,
  store,
  appHtml = "",
  lang = Language.en,
  structuredData = defaultStructuredData,
}: Partial<PageProps>): string => {
  const headParts: string[] = [
    '<meta charSet="utf-8" />',
    `<title>${escapeHtml(title ?? "")}</title>`,
  ];

  const scriptContent = strScript(store);

  if (scriptContent) {
    headParts.push(`<script>${scriptContent}</script>`);
  }

  headParts.push(
    `<script type="application/ld+json" data-route-schema="true">${serializeJson(
      structuredData,
    )}</script>`,
  );

  if (metas) {
    headParts.push(metas);
  }
  if (links) {
    headParts.push(links);
  }

  const bodyContent = `<div id="root">${appHtml}</div>`;

  return `<!DOCTYPE html><html lang="${escapeHtml(lang)}"><head>${headParts.join("")}</head><body class="bg-gradient font-sans text-zinc-900 selection:bg-zinc-400 selection:text-zinc-100 dark:text-zinc-200 dark:selection:bg-zinc-100 dark:selection:text-zinc-900 min-block-svh">${bodyContent}</body></html>`;
};
