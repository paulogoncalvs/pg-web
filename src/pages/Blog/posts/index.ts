import type { ComponentType } from "preact";

import type { RouteConfig } from "@/config/routes";

import routesConfig from "@/config/routes";
import { getLanguagePrefix, type Language } from "@/modules/language";

export interface MDXModule {
  default: ComponentType;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: number;
  tags: string[];
}

const blogPostModules = import.meta.glob<MDXModule>("./*/index.mdx");

export const blogPostLoaders: Record<string, () => Promise<MDXModule>> = {};
for (const [path, loader] of Object.entries(blogPostModules)) {
  const slug = path.split("/").slice(-2, -1)[0];
  blogPostLoaders[slug] = loader;
}

const mdxComponentCache = new Map<string, ComponentType>();

export async function loadBlogPost(slug: string): Promise<ComponentType> {
  const cached = mdxComponentCache.get(slug);
  if (cached) {
    return cached;
  }

  const loader = blogPostLoaders[slug];
  if (!loader) {
    throw new Error(`Unknown blog post: ${slug}`);
  }

  const mod = await loader();
  mdxComponentCache.set(slug, mod.default);
  return mod.default;
}

export async function preloadBlogPost(slug: string): Promise<void> {
  if (mdxComponentCache.has(slug) || !blogPostLoaders[slug]) {
    return;
  }

  await loadBlogPost(slug);
}

export function getCachedBlogPostComponent(slug: string): ComponentType | undefined {
  return mdxComponentCache.get(slug);
}

const getBlogRoute = (slug: string, lang: Language): RouteConfig | undefined =>
  routesConfig[`${getLanguagePrefix(lang)}/blog/${slug}/`];

const toBlogPost = (slug: string, routeConfig: RouteConfig): BlogPost => {
  const { date, readingTime, tags } = routeConfig.templateParameters;
  const descriptionMeta = routeConfig.templateParameters.head.metas.find(
    (meta) => meta.attributes?.name === "description",
  );

  return {
    slug,
    title: routeConfig.templateParameters.head.title,
    description: descriptionMeta?.attributes?.content ?? "",
    date: date ?? "",
    readingTime: readingTime ?? 0,
    tags: tags ?? [],
  };
};

export const getBlogPosts = (lang: Language): BlogPost[] => {
  const posts: BlogPost[] = [];

  for (const path of Object.keys(blogPostModules)) {
    const slug = path.split("/").slice(-2, -1)[0];
    const routeConfig = getBlogRoute(slug, lang);

    if (routeConfig) {
      posts.push(toBlogPost(slug, routeConfig));
    }
  }

  return posts.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
};

export const getBlogPost = (slug: string, lang: Language): BlogPost | undefined => {
  const routeConfig = getBlogRoute(slug, lang);

  return routeConfig ? toBlogPost(slug, routeConfig) : undefined;
};
