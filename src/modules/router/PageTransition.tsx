import type { FunctionalComponent, JSX } from "preact";

import { useContext, useEffect, useRef, useState } from "preact/hooks";

import { getRouteView } from "@/config/routes";
import { useSmoothHeight } from "@/hooks/useSmoothHeight";
import { stripLanguagePrefix } from "@/modules/language";
import { PageRevealContext } from "@/modules/router/pageReveal";
import { pageCache, preloadPage } from "@/modules/router/pages";
import { StoreContext } from "@/modules/store";
import { getBlogPostSlug } from "@/utils/blog";
import { classNames } from "@/utils/classNames";

const FADE_MS = 200;

/* Scroll only after the fade-out finished, when the new content is swapped in */
const scrollToTop = (): void => {
  window.scrollTo({ top: 0, behavior: "instant" });
};

interface PageTransitionProps {
  mainRef: { current: HTMLElement | null };
  path: string;
  render: (path: string) => JSX.Element;
}

type TransitionPhase = "idle" | "exiting" | "loading" | "entering";

const blogSlugOf = (path: string): string | undefined =>
  getRouteView(path) === "BlogPost" ? getBlogPostSlug(path) : undefined;

const preloadBlogPost = async (slug: string): Promise<void> => {
  const { preloadBlogPost: preload } = await import("@/pages/Blog/posts");
  await preload(slug);
};

const needsLoading = (path: string): boolean => {
  const view = getRouteView(path);
  return Boolean(view && !pageCache[view]);
};

export const PageTransition: FunctionalComponent<PageTransitionProps> = ({
  mainRef,
  path,
  render,
}) => {
  const { animationsEnabled, dispatch } = useContext(StoreContext);
  const [displayPath, setDisplayPath] = useState(path);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const contentRef = useRef<HTMLDivElement>(null);
  const prevPath = useRef(path);
  const targetRef = useRef(path);
  const preloadRef = useRef<Promise<void> | null>(null);
  const keepScrollRef = useRef(false);

  useSmoothHeight(mainRef, contentRef, animationsEnabled !== false);

  /* Jumping to the top only makes sense when the destination is a different
     page. Same-view navigations (blog pagination) keep the scroll position and
     let the page component scroll to its own content. */
  const scrollTopUnlessKept = (): void => {
    if (!keepScrollRef.current) {
      scrollToTop();
    }
  };

  useEffect(() => {
    if (path === prevPath.current) {
      return;
    }
    /* Same page, only the language changed: swap instantly — the store already
       flipped all translated text, so fading out/in would replay the animation
       over identical content */
    const isLocaleSwitch = stripLanguagePrefix(path) === stripLanguagePrefix(prevPath.current);
    /* The blog list owns the scroll position for its filters and pagination,
       and a locale switch keeps the reading position. Every other route change
       starts at the top, including post → post links. */
    keepScrollRef.current =
      isLocaleSwitch ||
      (getRouteView(path) === "Blog" && getRouteView(prevPath.current) === "Blog");
    prevPath.current = path;

    if (!animationsEnabled || isLocaleSwitch) {
      setDisplayPath(path);
      setPhase("idle");
      scrollTopUnlessKept();
      dispatch({ type: "UPDATE", payload: { isNavigating: needsLoading(path) } });
      return;
    }

    targetRef.current = path;
    const view = getRouteView(path);
    const slug = blogSlugOf(path);
    const preloads: Promise<void>[] = [];

    if (view && !pageCache[view]) {
      preloads.push(preloadPage(view));
    }
    if (slug) {
      preloads.push(preloadBlogPost(slug));
    }
    if (preloads.length > 0) {
      preloadRef.current = Promise.all(preloads).then(() => undefined);
    } else {
      preloadRef.current = null;
    }
    setPhase("exiting");
  }, [path, animationsEnabled, dispatch]);

  useEffect(() => {
    if (phase !== "exiting") {
      return;
    }

    const timer = window.setTimeout(() => {
      /* Blog posts load their MDX separately from the page chunk, so wait for
         it before swapping to avoid growing the page during the fade-in */
      if (needsLoading(path) || blogSlugOf(path)) {
        dispatch({ type: "UPDATE", payload: { isNavigating: true } });
        setPhase("loading");
      } else {
        scrollTopUnlessKept();
        dispatch({ type: "UPDATE", payload: { isNavigating: false } });
        setDisplayPath(path);
        setPhase("entering");
      }
    }, FADE_MS);

    return () => window.clearTimeout(timer);
  }, [phase, path, dispatch]);

  useEffect(() => {
    if (phase !== "loading") {
      return;
    }

    let current = true;
    const target = targetRef.current;

    const finish = (): void => {
      if (!current || targetRef.current !== target) {
        return;
      }
      scrollTopUnlessKept();
      dispatch({ type: "UPDATE", payload: { isNavigating: false } });
      setDisplayPath(target);
      setPhase("entering");
    };

    void (preloadRef.current ?? Promise.resolve()).then(finish).catch(finish);

    return () => {
      current = false;
    };
  }, [phase, dispatch]);

  useEffect(() => {
    if (phase !== "entering") {
      return;
    }
    const timer = window.setTimeout(() => setPhase("idle"), FADE_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <div
      ref={contentRef}
      class={classNames(
        "flex flex-col",
        "transition-opacity duration-200 ease-out motion-reduce:transition-none",
        phase === "idle" || phase === "entering" ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <PageRevealContext.Provider value={phase === "idle"}>
        {render(displayPath)}
      </PageRevealContext.Provider>
    </div>
  );
};
