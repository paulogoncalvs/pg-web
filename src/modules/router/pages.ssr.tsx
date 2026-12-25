import type { ComponentType, JSX } from "preact";

import { getRouteView } from "@/config/routes";
import About from "@/pages/About";
import Accessibility from "@/pages/Accessibility";
import Blog from "@/pages/Blog";
import BlogPost from "@/pages/Blog/BlogPost";
import Contact from "@/pages/Contact";
import Home from "@/pages/Home";
import NotFound from "@/pages/NotFound";
import Offline from "@/pages/Offline";
import Privacy from "@/pages/Privacy";
import { getBlogPostSlug } from "@/utils/blog";

interface MDXModule {
  default: ComponentType;
}

const mdxModules = import.meta.glob<MDXModule>("../../pages/Blog/posts/*/index.mdx", {
  eager: true,
});
const mdxComponents: Record<string, ComponentType> = {};
for (const [path, mod] of Object.entries(mdxModules)) {
  const slug = path.split("/").slice(-2, -1)[0];
  mdxComponents[slug] = mod.default;
}

const pages = {
  About,
  Accessibility,
  Blog,
  BlogPost,
  Contact,
  Home,
  NotFound,
  Offline,
  Privacy,
} as const;

export const RouterPage = (url: string): JSX.Element => {
  const view = getRouteView(url) as keyof typeof pages | undefined;

  if (!view || !pages[view]) {
    return <NotFound />;
  }

  if (view === "BlogPost") {
    const slug = getBlogPostSlug(url);
    const MDXComponent = slug ? mdxComponents[slug] : undefined;
    return <BlogPost MDXComponent={MDXComponent} />;
  }

  const Page = pages[view];
  return <Page />;
};
