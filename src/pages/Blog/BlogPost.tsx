import type { ComponentType, FunctionalComponent, JSX } from "preact";

import { MDXProvider } from "@mdx-js/preact";
import { useState, useEffect, useLayoutEffect, useRef } from "preact/hooks";
import { useLocation } from "wouter-preact";

import arrowBackIcon from "@/assets/icons/arrow_back.svg";
import { BlogMeta } from "@/components/BlogMeta";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { LoadingContent } from "@/components/LoadingContent";
import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Tag } from "@/components/Tag";
import { useTranslate } from "@/modules/i18n";
import { Language, localizePath } from "@/modules/language";
import { getBlogPostSlug, getRelatedPosts } from "@/utils/blog";

import { BlogToc, BlogTocMobile, type TocHeading } from "./BlogToc";
import {
  blogPostLoaders,
  getCachedBlogPostComponent,
  getBlogPost,
  getBlogPosts,
  loadBlogPost,
} from "./posts";
import { RelatedPosts } from "./RelatedPosts";
import { useBlogNavigation } from "./useBlogNavigation";
import { useProseReveal } from "./useProseReveal";

interface MDXState {
  slug: string | undefined;
  Component: ComponentType | null;
  loading: boolean;
  failed: boolean;
}

function getInitialMDXState(slug: string | undefined): MDXState {
  const cached = slug ? getCachedBlogPostComponent(slug) : undefined;
  return { slug, Component: cached ?? null, loading: false, failed: false };
}

function useMDXComponent(slug: string | undefined): {
  Component: ComponentType | null;
  loading: boolean;
  failed: boolean;
} {
  const [state, setState] = useState<MDXState>(() => getInitialMDXState(slug));

  useEffect(() => {
    if (!slug) {
      setState({ slug, Component: null, loading: false, failed: false });
      return;
    }

    const cached = getCachedBlogPostComponent(slug);
    if (cached) {
      setState({ slug, Component: cached, loading: false, failed: false });
      return;
    }

    /* Reset a previous post or failure before this slug starts loading */
    setState((prev) =>
      prev.slug === slug && prev.Component === null && !prev.failed && !prev.loading
        ? prev
        : { slug, Component: null, loading: false, failed: false },
    );

    const loader = blogPostLoaders[slug];
    if (!loader) {
      setState({ slug, Component: null, loading: false, failed: false });
      return;
    }

    /* Not flagged as loading yet: the timer gives fast chunks a grace period,
       so a chunk that resolves quickly never flashes the skeleton */
    const loadingTimer = setTimeout(() => {
      setState((prev) =>
        prev.slug === slug && prev.Component === null && !prev.failed
          ? { ...prev, loading: true }
          : prev,
      );
    }, 200);

    let current = true;
    loadBlogPost(slug)
      .then((Component) => {
        if (current) {
          clearTimeout(loadingTimer);
          setState({ slug, Component, loading: false, failed: false });
        }
      })
      .catch(() => {
        if (current) {
          clearTimeout(loadingTimer);
          setState({ slug, Component: null, loading: false, failed: true });
        }
      });

    return () => {
      current = false;
      clearTimeout(loadingTimer);
    };
  }, [slug]);

  const cached = slug ? getCachedBlogPostComponent(slug) : undefined;
  if (cached) {
    return { Component: cached, loading: false, failed: false };
  }

  if (state.slug !== slug) {
    return { Component: null, loading: false, failed: false };
  }

  const { Component, loading, failed } = state;
  return { Component, loading, failed };
}

const mdxComponents = {
  pre: (props: JSX.IntrinsicElements["pre"]) => <pre tabindex={0} {...props} />,
};

const skeletonWidths = [
  "w-full",
  "w-5/6",
  "w-2/3",
  "w-4/5",
  "w-3/4",
  "w-full",
  "w-11/12",
  "w-3/4",
  "w-full",
  "w-5/6",
  "w-4/5",
  "w-full",
  "w-2/3",
  "w-7/8",
  "w-full",
  "w-5/6",
  "w-3/4",
  "w-11/12",
  "w-full",
  "w-4/5",
  "w-full",
  "w-11/12",
  "w-3/4",
  "w-full",
  "w-5/6",
  "w-4/5",
  "w-full",
  "w-2/3",
  "w-7/8",
  "w-full",
  "w-5/6",
  "w-3/4",
  "w-11/12",
  "w-full",
  "w-4/5",
] as const;

interface BlogPostProps {
  MDXComponent?: ComponentType;
  path?: string;
}

const BlogPost: FunctionalComponent<BlogPostProps> = (props) => {
  const [location] = useLocation();
  const { t, l: lang } = useTranslate();
  const { backToBlog } = useBlogNavigation();

  const slug = getBlogPostSlug(props.path ?? location);
  const blogHref = localizePath("/blog/", lang);
  const { Component: lazyComponent, loading, failed: loadFailed } = useMDXComponent(slug);
  const post = slug ? getBlogPost(slug, lang) : undefined;
  const relatedPosts = post ? getRelatedPosts(post, getBlogPosts(lang)) : [];

  const MDXComponent = props.MDXComponent ?? lazyComponent;
  const isLoading = loading && !props.MDXComponent;
  const isLoadFailed = loadFailed && !props.MDXComponent;
  const contentRef = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<TocHeading[]>([]);

  useProseReveal(contentRef, MDXComponent);

  /* Computed before paint so the TOC joins the page's initial reveal batch. */
  useLayoutEffect(() => {
    const container = contentRef.current;

    if (!container) {
      setHeadings([]);
      return;
    }

    const nodes = Array.from(container.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id]"));
    const next = nodes
      .map((node) => {
        const text = Array.from(node.childNodes)
          .filter(
            (child) =>
              child.nodeType !== 1 || !(child as Element).classList.contains("heading-anchor"),
          )
          .map((child) => child.textContent ?? "")
          .join("")
          .trim();

        return {
          id: node.id,
          level: node.tagName === "H2" ? (2 as const) : (3 as const),
          text,
        };
      })
      .filter((heading) => heading.id && heading.text);

    setHeadings(next);
  }, [MDXComponent, lang]);

  return (
    <article class="page-shell">
      <div class="max-w-3xl min-[1920px]:max-w-5xl min-[2560px]:max-w-6xl">
        <ScrollReveal direction="up" forceVisible>
          <Link
            href={blogHref}
            onClick={(event) => backToBlog(event, blogHref)}
            class="interactive interactive-icon interactive-sm"
          >
            <Icon src={arrowBackIcon} class="size-3" aria-hidden />
            {t("blog_back_link")}
          </Link>
        </ScrollReveal>

        <PageHeading
          title={post?.title || (!MDXComponent && t("blog_post_not_found"))}
          subtitle={post?.description || ""}
          class="mt-6"
        />

        {(post?.date || post?.readingTime) && (
          <ScrollReveal as="div" class="mt-6">
            <BlogMeta date={post?.date ?? ""} readingTime={post?.readingTime ?? 0} size="base" />
          </ScrollReveal>
        )}

        {post?.tags && post.tags.length > 0 && (
          <div class="mt-4 flex flex-wrap items-center gap-1.5">
            {post.tags.map((tag) => (
              <ScrollReveal key={tag}>
                <Tag tag={tag} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>

      <div class="mt-10 border-t hairline pt-10">
        <div class="lg:grid lg:grid-cols-[minmax(0,72ch)_12rem] lg:gap-12 min-[120rem]:grid-cols-[minmax(0,72ch)_16rem] min-[120rem]:gap-16 min-[160rem]:grid-cols-[minmax(0,80ch)_18rem] min-[160rem]:gap-20">
          <div class="max-w-[72ch] min-[2560px]:max-w-[80ch]">
            <BlogTocMobile headings={headings} />
            {MDXComponent ? (
              <>
                <div
                  ref={contentRef}
                  class="prose prose-reveal content-auto"
                  lang={lang === Language.pt ? Language.en : undefined}
                >
                  <MDXProvider components={mdxComponents}>
                    <MDXComponent />
                  </MDXProvider>
                </div>
                <ScrollReveal as="p" class="mt-12 border-t hairline pt-8 text-sm muted-copy italic">
                  🏁 {t("blog_post_footer")}
                </ScrollReveal>
              </>
            ) : isLoadFailed ? (
              <p role="alert" class="surface-panel p-6 muted-copy">
                {t("blog_post_load_error")}
              </p>
            ) : (
              isLoading && (
                <div class="relative min-h-[60dvh]">
                  <LoadingContent align="start" class="pb-10" />
                  <ScrollReveal class="flex flex-col gap-3">
                    {skeletonWidths.map((width, index) => (
                      <div
                        key={`blog-post-sklt-${index + 1}`}
                        class={`h-4 ${width} animate-pulse rounded-sm bg-stone-400/60 dark:bg-zinc-600/60`}
                      />
                    ))}
                  </ScrollReveal>
                </div>
              )
            )}
          </div>

          <BlogToc headings={headings} />
        </div>
      </div>

      {relatedPosts.length > 0 && <RelatedPosts posts={relatedPosts} />}
    </article>
  );
};

export default BlogPost;
