import { useContext, useEffect, useRef } from "preact/hooks";

import { PageRevealContext } from "@/modules/router/pageReveal";

const PROSE_STAGGER_MS = 60;
const PROSE_STAGGER_LIMIT = 4;

const revealBlocks = (blocks: HTMLElement[]): void => {
  if (blocks.length === 0) {
    return;
  }

  const ordered = [...blocks].sort((a, b) => {
    if (a === b) {
      return 0;
    }
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
  });

  ordered.forEach((block, index) => {
    block.style.setProperty(
      "--prose-delay",
      `${Math.min(index, PROSE_STAGGER_LIMIT) * PROSE_STAGGER_MS}ms`,
    );
    block.classList.add("is-revealed");
  });
};

/**
 * Reveals the direct children of the MDX prose container one block at a time
 * as they enter the viewport. The container is hidden by CSS only while JS is
 * active, so no-JS and error fallbacks stay readable.
 */
export const useProseReveal = <T extends HTMLElement>(
  containerRef: { current: T | null },
  contentKey: unknown,
): void => {
  const revealsReady = useContext(PageRevealContext);
  const readyRef = useRef(revealsReady);
  const pendingRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    readyRef.current = revealsReady;

    if (!revealsReady || pendingRef.current.length === 0) {
      return;
    }

    const pending = pendingRef.current;
    pendingRef.current = [];
    revealBlocks(pending);
  }, [revealsReady]);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const blocks = Array.from(container.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && !child.matches("script, style"),
    );

    if (blocks.length === 0) {
      return;
    }

    pendingRef.current = [];

    const cleanup = (): void => {
      pendingRef.current = [];

      for (const block of blocks) {
        block.classList.remove("is-revealed");
        block.style.removeProperty("--prose-delay");
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      if (readyRef.current) {
        revealBlocks(blocks);
      } else {
        pendingRef.current = blocks;
      }
      return cleanup;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting: HTMLElement[] = [];

        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          const block = entry.target as HTMLElement;
          observer.unobserve(block);

          if (readyRef.current) {
            intersecting.push(block);
          } else {
            pendingRef.current.push(block);
          }
        }

        revealBlocks(intersecting);
      },
      { threshold: 0, rootMargin: "0px 0px -20px 0px" },
    );

    for (const block of blocks) {
      observer.observe(block);
    }

    return () => {
      observer.disconnect();
      cleanup();
    };
  }, [containerRef, contentKey]);
};
