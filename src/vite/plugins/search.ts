import type { Plugin } from "vite";

import fs from "node:fs";
import path from "node:path";

import type { BlogSearchRecord } from "../../utils/blog.ts";

import { getBlogPostSummaries } from "../../config/routes/index.ts";
import { Language } from "../../modules/language/index.ts";
import { resolveFromRoot } from "../utils/shared.ts";

const SEARCH_INDEX_FILENAME = "blog-search.json";
const POSTS_DIR = resolveFromRoot("src/pages/Blog/posts");
const BODY_MAX_CHARS = 12_000;

const htmlEntities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
};

const mdxToSearchText = (source: string): string =>
  source
    .replace(/^---[\s\S]*?---/, "")
    .replace(/^import\s.+$/gm, "")
    .replace(/^export\s.+$/gm, "")
    .replace(/```[a-z0-9-]*/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/&(?:amp|lt|gt);/g, (entity) => htmlEntities[entity] ?? entity)
    .replace(/[#>*_`~|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, BODY_MAX_CHARS);

const readPostBody = (slug: string): string => {
  try {
    const source = fs.readFileSync(path.join(POSTS_DIR, slug, "index.mdx"), "utf-8");
    return mdxToSearchText(source);
  } catch {
    return "";
  }
};

export const createBlogSearchIndex = (): string => {
  const englishPosts = getBlogPostSummaries(Language.en);
  const portuguesePosts = new Map(
    getBlogPostSummaries(Language.pt).map((post) => [post.slug, post]),
  );

  const posts: BlogSearchRecord[] = englishPosts.map((post) => {
    const portuguese = portuguesePosts.get(post.slug);
    const body = readPostBody(post.slug);

    return {
      slug: post.slug,
      date: post.date,
      tags: post.tags,
      body,
      translations: {
        en: { title: post.title, description: post.description },
        pt: {
          title: portuguese?.title ?? post.title,
          description: portuguese?.description ?? post.description,
        },
      },
    };
  });

  return JSON.stringify({ version: 1, posts });
};

export function searchPlugin(): Plugin {
  return {
    name: "vite-plugin-blog-search",

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== `/${SEARCH_INDEX_FILENAME}`) {
          return next();
        }

        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(createBlogSearchIndex());
      });
    },

    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: SEARCH_INDEX_FILENAME,
        source: createBlogSearchIndex(),
      });
    },
  };
}
