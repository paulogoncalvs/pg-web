import type { Plugin } from "vite";

import { baseUrl } from "../../config/global/constants.ts";
import { getBlogPostSummaries } from "../../config/routes/index.ts";
import { Language } from "../../modules/language/index.ts";

const cleanBaseUrl = baseUrl.replace(/\/+$/, "");
const feedUrl = `${cleanBaseUrl}/feed.xml`;
const blogUrl = `${cleanBaseUrl}/blog/`;
const initialYear = 2021;

const escapeXml = (value: string): string =>
  value.replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      default:
        return "&quot;";
    }
  });

const toRfc822 = (date: string): string => new Date(`${date}T00:00:00Z`).toUTCString();

const createFeed = (): string => {
  const posts = getBlogPostSummaries(Language.en);
  const currentYear = new Date().getFullYear();
  const lastBuildDate = posts[0]?.date ? toRfc822(posts[0].date) : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = `${cleanBaseUrl}/blog/${post.slug}/`;
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(post.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${toRfc822(post.date)}</pubDate>`,
        `      <description>${escapeXml(post.description)}</description>`,
        categories,
        "    </item>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Paulo Gonçalves — Blog</title>
    <link>${blogUrl}</link>
    <description>Notes on architecture, performance, accessibility, and the craft of building for the web.</description>
    <language>en</language>
    <copyright>© ${initialYear}-${currentYear} Paulo Gonçalves</copyright>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
};

export function rssPlugin(): Plugin {
  return {
    name: "vite-plugin-rss",

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== "/feed.xml") {
          return next();
        }

        res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
        res.end(createFeed());
      });
    },

    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "feed.xml",
        source: createFeed(),
      });
    },
  };
}
