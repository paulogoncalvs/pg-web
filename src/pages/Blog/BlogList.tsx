import type { ComponentChildren, FunctionalComponent } from "preact";

import { useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from "preact/hooks";
import { useLocation, useSearchParams } from "wouter-preact";

import type { BlogSearchRecord } from "@/utils/blog";

import closeIcon from "@/assets/icons/close.svg";
import searchIcon from "@/assets/icons/search.svg";
import { BlogMeta } from "@/components/BlogMeta";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHeading } from "@/components/PageHeading";
import { Pagination } from "@/components/Pagination";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Tag } from "@/components/Tag";
import { blogPostsPerPage } from "@/config/global/constants";
import { useTranslate } from "@/modules/i18n";
import { localizePath } from "@/modules/language";
import { StoreContext } from "@/modules/store";
import { getBlogPageFromPath, searchBlogPosts, stripBlogPagePath } from "@/utils/blog";
import { classNames } from "@/utils/classNames";
import { interactiveActive } from "@/utils/interactive";

import { BlogIllustration } from "./BlogIllustration";
import { getBlogPosts } from "./posts";
import { loadBlogSearchIndex } from "./searchIndex";
import { useBlogNavigation } from "./useBlogNavigation";

/* Gap left above the list so the heading stays visible after scrolling */
const SCROLL_OFFSET = 120;

/* Below this distance the list is already "where it should be" — scrolling
   would be a no-op the user only perceives as a flicker */
const SCROLL_SLACK = 0;

const readSearchParams = (): URLSearchParams => {
  if (typeof window !== "undefined" && window.location.search) {
    return new URLSearchParams(window.location.search);
  }
  return new URLSearchParams();
};

interface BlogListProps {
  path?: string;
}

interface FilterLinkProps {
  href: string;
  active: boolean;
  onClick: (event: Event, href: string) => void;
  class?: string;
  children: ComponentChildren;
}

const FilterLink: FunctionalComponent<FilterLinkProps> = ({
  href,
  active,
  onClick,
  class: classes,
  children,
}) => (
  <Link
    href={href}
    onClick={(event) => onClick(event, href)}
    class={classNames("interactive interactive-sm", active && interactiveActive, classes)}
    aria-current={active ? "true" : undefined}
  >
    {children}
  </Link>
);

interface FilterGroupProps {
  id: string;
  label: string;
  class?: string;
  children: ComponentChildren;
}

const FilterGroup: FunctionalComponent<FilterGroupProps> = ({
  id,
  label,
  class: classes,
  children,
}) => (
  <ScrollReveal direction="up" class={classes}>
    <div class="flex flex-col items-start gap-2">
      <span id={id} class="eyebrow">
        {label}
      </span>
      <div role="group" aria-labelledby={id} class="flex max-w-full flex-wrap gap-1.5">
        {children}
      </div>
    </div>
  </ScrollReveal>
);

const BlogList: FunctionalComponent<BlogListProps> = ({ path }) => {
  const { t, l: lang } = useTranslate();
  const { animationsEnabled } = useContext(StoreContext);
  const [location] = useLocation();
  const { openPost, navigateTo } = useBlogNavigation();
  const currentPath = path ?? location;
  const [wouterParams] = useSearchParams();
  const searchParams =
    wouterParams.toString() === "" && typeof window !== "undefined" && window.location.search
      ? readSearchParams()
      : wouterParams;
  const searchString = searchParams.toString();

  const searchId = useId();
  const searchStatusId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [searchIndex, setSearchIndex] = useState<BlogSearchRecord[] | null>(null);

  const requestSearchIndex = useCallback(() => {
    loadBlogSearchIndex()
      .then((records) => setSearchIndex(records))
      .catch(() => {
        /* The list already has title, description, and tag metadata, so the
           in-memory fallback keeps search usable when the index cannot load. */
      });
  }, []);

  const updateQuery = useCallback((next: string) => {
    setQuery(next);

    if (typeof window === "undefined") {
      return;
    }

    const params = new URLSearchParams(window.location.search);

    if (next.trim()) {
      params.set("q", next);
    } else {
      params.delete("q");
    }
    params.delete("page");

    const basePath = stripBlogPagePath(window.location.pathname);
    const search = params.toString();
    const hash = window.location.hash;

    window.history.replaceState(
      window.history.state,
      "",
      `${basePath}${search ? `?${search}` : ""}${hash}`,
    );
  }, []);

  const clearSearch = useCallback(() => {
    updateQuery("");
    searchInputRef.current?.focus();
  }, [updateQuery]);

  useEffect(() => {
    if (query.trim()) {
      requestSearchIndex();
    }
  }, [query, requestSearchIndex]);

  useEffect(() => {
    setQuery(new URLSearchParams(searchString).get("q") ?? "");
  }, [searchString]);

  const sortParam = searchParams.get("sort");
  const sortOrder = sortParam === "oldest" ? "oldest" : "newest";
  const hasQuery = query.trim().length > 0;
  const relevanceOrder = hasQuery && sortParam !== "newest" && sortParam !== "oldest";

  const postsRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const blogPosts = useMemo(() => getBlogPosts(lang), [lang]);

  const selectedTag = useMemo(() => searchParams.get("tag") || null, [searchParams]);

  const currentPage = useMemo(() => {
    const fromPath = getBlogPageFromPath(currentPath);
    if (fromPath !== undefined) {
      return fromPath;
    }

    const fromQuery = Number.parseInt(searchParams.get("page") ?? "", 10);
    return Number.isNaN(fromQuery) ? 1 : fromQuery;
  }, [currentPath, searchParams]);

  const allTags = useMemo(() => {
    const tags = new Set<string>();

    for (const post of blogPosts) {
      for (const tag of post.tags) {
        tags.add(tag);
      }
    }

    return [...tags].sort();
  }, [blogPosts]);

  const filteredPosts = useMemo(() => {
    if (!selectedTag) {
      return blogPosts;
    }

    return blogPosts.filter((post) => post.tags.includes(selectedTag));
  }, [blogPosts, selectedTag]);

  const sortedPosts = useMemo(() => {
    if (sortOrder === "newest") {
      return filteredPosts;
    }

    return [...filteredPosts].reverse();
  }, [filteredPosts, sortOrder]);

  const indexBySlug = useMemo(() => {
    if (!searchIndex) {
      return null;
    }

    return new Map(searchIndex.map((record) => [record.slug, record]));
  }, [searchIndex]);

  const visiblePosts = useMemo(() => {
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return sortedPosts;
    }

    const entries = sortedPosts.map((post) => {
      const record = indexBySlug?.get(post.slug);
      const translation = record?.translations[lang === "pt" ? "pt" : "en"];

      return {
        ...post,
        title: translation?.title ?? post.title,
        description: translation?.description ?? post.description,
        body: translation?.body ?? "",
        tags: [...new Set([...post.tags, ...post.tags.map((tag) => t(`tag_${tag}`))])],
      };
    });

    const ranked = searchBlogPosts(entries, trimmedQuery);
    const postsBySlug = new Map(sortedPosts.map((post) => [post.slug, post]));

    if (relevanceOrder) {
      return ranked.flatMap((entry) => {
        const post = postsBySlug.get(entry.slug);
        return post ? [post] : [];
      });
    }

    /* An explicit date sort keeps its order; the ranking only decides which
       posts match, so the toggle above the list stays truthful. */
    const matchingSlugs = new Set(ranked.map((entry) => entry.slug));
    return sortedPosts.filter((post) => matchingSlugs.has(post.slug));
  }, [indexBySlug, lang, query, relevanceOrder, sortedPosts, t]);

  const totalPages = Math.max(1, Math.ceil(visiblePosts.length / blogPostsPerPage));

  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);

  const paginatedPosts = useMemo(() => {
    const start = (safeCurrentPage - 1) * blogPostsPerPage;

    return visiblePosts.slice(start, start + blogPostsPerPage);
  }, [visiblePosts, safeCurrentPage]);

  const buildBlogUrl = useCallback(
    (extraParams: Record<string, string | null>) => {
      const basePath = stripBlogPagePath(currentPath.split("?")[0]);
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(extraParams).forEach(([key, value]) => {
        if (!value) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      params.delete("page");
      const qs = params.toString();
      return `${basePath}${qs ? `?${qs}` : ""}`;
    },
    [currentPath, searchParams],
  );

  const filterLinks = useMemo(
    () => ({
      all: buildBlogUrl({ tag: null }),
      tags: allTags.map((tag) => ({ tag, href: buildBlogUrl({ tag }) })),
      relevance: buildBlogUrl({ sort: null }),
      /* Relevance is the implicit search order, so Newest needs an explicit
         parameter while a query is active to become selectable again. */
      newest: buildBlogUrl({ sort: hasQuery ? "newest" : null }),
      oldest: buildBlogUrl({ sort: "oldest" }),
    }),
    [allTags, buildBlogUrl, hasQuery],
  );

  /* Scroll to the list — not to the top of the page — whenever the result set
     changes, so the heading stays put and the new posts start right below it */
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!postsRef.current) {
      return;
    }

    const top = postsRef.current.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;

    if (Math.abs(top - window.scrollY) <= SCROLL_SLACK) {
      return;
    }

    window.scrollTo({
      top,
      behavior: animationsEnabled ? "smooth" : "instant",
    });
  }, [safeCurrentPage, selectedTag, sortOrder, animationsEnabled]);

  return (
    <section class="page-shell">
      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
        <div class="max-w-2xl min-w-0">
          <PageHeading title={t("blog_page_title")} subtitle={t("blog_page_subtitle")} />
          <ScrollReveal direction="up" class="mt-8">
            <form
              role="search"
              data-js-enhancement
              class="max-w-xl"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              <label htmlFor={searchId} class="eyebrow">
                {t("blog_search_label")}
              </label>
              <div class="relative mt-2">
                <Icon
                  src={searchIcon}
                  class="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 muted-copy"
                  aria-hidden
                />
                <input
                  ref={searchInputRef}
                  id={searchId}
                  type="search"
                  name="q"
                  value={query}
                  placeholder={t("blog_search_placeholder")}
                  autocomplete="off"
                  enterkeyhint="search"
                  aria-describedby={searchStatusId}
                  aria-controls="blog-results"
                  onFocus={requestSearchIndex}
                  onInput={(event) => updateQuery(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape" && query) {
                      event.preventDefault();
                      clearSearch();
                    }
                  }}
                  class="w-full rounded-2xl border border-stone-300/80 bg-stone-100/70 py-3.5 pr-14 pl-12 text-base text-zinc-900 shadow-[inset_0_1px_2px_rgba(28,25,23,0.06)] focus-ring transition-colors placeholder:text-ink-muted focus:border-stone-400 focus:bg-white dark:border-white/15 dark:bg-zinc-900/50 dark:text-white dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)] dark:placeholder:text-zinc-500 dark:focus:border-white/25 dark:focus:bg-zinc-900/70"
                />
                {query && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    aria-label={t("blog_search_clear")}
                    class="icon-control absolute top-1/2 right-1 -translate-y-1/2 dark:text-white"
                  >
                    <Icon src={closeIcon} class="size-3.5" aria-hidden />
                  </button>
                )}
              </div>
              <p id={searchStatusId} role="status" class="mt-2 min-h-4 meta-copy">
                {query.trim()
                  ? visiblePosts.length === 1
                    ? t("blog_search_result_one")
                    : t("blog_search_results", { count: String(visiblePosts.length) })
                  : ""}
              </p>
            </form>
          </ScrollReveal>
        </div>
        <ScrollReveal direction="down" class="hidden md:block">
          <BlogIllustration />
        </ScrollReveal>
      </div>

      <div class="mt-8 lg:mt-10" ref={postsRef}>
        <div
          data-js-enhancement
          class="mt-6 flex flex-col gap-5 border-b hairline pb-6 @3xl:flex-row @3xl:items-end @3xl:justify-between"
        >
          {allTags.length > 0 && (
            <FilterGroup id="tag-filter-label" label={t("blog_filter_tag")}>
              <FilterLink href={filterLinks.all} active={!selectedTag} onClick={navigateTo}>
                {t("blog_filter_all")}
              </FilterLink>

              {filterLinks.tags.map(({ tag, href }) => (
                <FilterLink
                  key={tag}
                  href={href}
                  active={selectedTag === tag}
                  onClick={navigateTo}
                  class="capitalize"
                >
                  {t(`tag_${tag}`)}
                </FilterLink>
              ))}
            </FilterGroup>
          )}

          <FilterGroup id="sort-filter-label" label={t("blog_sort_label")} class="@3xl:ml-auto">
            {hasQuery && (
              <FilterLink href={filterLinks.relevance} active={relevanceOrder} onClick={navigateTo}>
                {t("blog_sort_relevance")}
              </FilterLink>
            )}

            <FilterLink
              href={filterLinks.newest}
              active={hasQuery ? sortParam === "newest" : sortOrder === "newest"}
              onClick={navigateTo}
            >
              {t("blog_sort_newest")}
            </FilterLink>

            <FilterLink
              href={filterLinks.oldest}
              active={sortOrder === "oldest"}
              onClick={navigateTo}
            >
              {t("blog_sort_oldest")}
            </FilterLink>
          </FilterGroup>
        </div>

        <div id="blog-results" class="mt-8">
          {paginatedPosts.length > 0 ? (
            <div
              class="grid grid-cols-1 gap-4 sm:grid-cols-2"
              key={`bloglist-${selectedTag}-${relevanceOrder ? "relevance" : sortOrder}-${safeCurrentPage}`}
            >
              {paginatedPosts.map((post) => {
                const href = localizePath(`/blog/${post.slug}/`, lang);

                return (
                  <ScrollReveal key={post.slug} class="flex">
                    <a
                      href={href}
                      onClick={(event) => openPost(event, href)}
                      class="group interactive-card w-full"
                    >
                      <article class="flex h-full flex-col">
                        <BlogMeta
                          date={post.date}
                          readingTime={post.readingTime}
                          class="self-start"
                        />

                        <h2 class="mt-3 text-lg leading-snug tracking-tight sm:text-xl">
                          {post.title}
                        </h2>

                        <p class="mt-2 line-clamp-3 body-copy">{post.description}</p>

                        {post.tags.length > 0 && (
                          <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-5">
                            {post.tags.map((tag) => (
                              <Tag key={tag} tag={tag} />
                            ))}
                          </div>
                        )}
                      </article>
                    </a>
                  </ScrollReveal>
                );
              })}
            </div>
          ) : (
            <div class="flex flex-col items-start gap-3">
              <p class="body-copy">
                {query.trim()
                  ? t("blog_search_no_results", { query: query.trim() })
                  : t("blog_no_posts_found")}
              </p>
              {query.trim() && (
                <button type="button" onClick={clearSearch} class="interactive interactive-sm">
                  {t("blog_search_clear")}
                </button>
              )}
            </div>
          )}
        </div>

        {totalPages > 1 && (
          <ScrollReveal
            key={`pagination-${selectedTag ?? "all"}-${relevanceOrder ? "relevance" : sortOrder}-${safeCurrentPage}`}
            direction="up"
            class="mt-10"
          >
            <Pagination totalPages={totalPages} currentPage={safeCurrentPage} />
          </ScrollReveal>
        )}

        <ScrollReveal as="p" class="mt-8 meta-copy">
          ℹ️ {t("blog_posts_english_only")}
        </ScrollReveal>
      </div>
    </section>
  );
};

export default BlogList;
