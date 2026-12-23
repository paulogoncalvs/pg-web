import { useEffect, useRef } from "preact/hooks";

const HEIGHT_ANIMATION_MS = 200;
const HEIGHT_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const RESIZING_CLASS = "is-resizing";

interface MeasuredElementRef {
  current: HTMLElement | null;
}

interface MeasuredSize {
  viewportWidth: number;
  height: number;
}

/**
 * Eases the layout height of `container` towards the height of `content`.
 * Heights are measured from the live layout, so the container keeps adjusting
 * to loaded content instead of reserving a fixed size.
 */
export const useSmoothHeight = (
  containerRef: MeasuredElementRef,
  contentRef: MeasuredElementRef,
  enabled: boolean,
): void => {
  const animationRef = useRef<Animation | null>(null);
  const previousSizeRef = useRef<MeasuredSize | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const content = contentRef.current;

    if (!container || !content || typeof container.animate !== "function") {
      return;
    }

    const measure = (): MeasuredSize => ({
      viewportWidth: window.innerWidth,
      height: container.offsetHeight,
    });

    previousSizeRef.current = measure();

    const stop = (): void => {
      animationRef.current?.cancel();
      animationRef.current = null;
      container.classList.remove(RESIZING_CLASS);
    };

    const observer = new ResizeObserver(() => {
      const previous = previousSizeRef.current ?? measure();
      const from = animationRef.current ? container.offsetHeight : previous.height;

      stop();

      const next = measure();
      previousSizeRef.current = next;

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const viewportChanged = Math.abs(next.viewportWidth - previous.viewportWidth) > 1;

      if (!enabled || prefersReducedMotion || viewportChanged || Math.abs(next.height - from) < 1) {
        return;
      }

      container.classList.add(RESIZING_CLASS);

      const animation = container.animate(
        [{ height: `${from}px` }, { height: `${next.height}px` }],
        {
          duration: HEIGHT_ANIMATION_MS,
          easing: HEIGHT_EASING,
          fill: "both",
        },
      );

      animationRef.current = animation;

      animation.onfinish = (): void => {
        if (animationRef.current !== animation) {
          return;
        }
        stop();
        previousSizeRef.current = measure();
      };
    });

    observer.observe(content);

    return () => {
      observer.disconnect();
      stop();
    };
  }, [containerRef, contentRef, enabled]);
};
