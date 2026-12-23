import { useEffect, useRef } from "preact/hooks";

let sharedObserver: IntersectionObserver | null = null;
const callbacks = new Map<Element, (staggerIndex: number) => void>();

const sortByDocumentOrder = (a: Element, b: Element): number => {
  if (a === b) {
    return 0;
  }
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
};

const createObserver = (): IntersectionObserver => {
  return new IntersectionObserver(
    (entries) => {
      const intersecting = entries
        .filter((entry) => entry.isIntersecting && callbacks.has(entry.target))
        .map((entry) => entry.target)
        .sort(sortByDocumentOrder);

      intersecting.forEach((target, index) => {
        const callback = callbacks.get(target);
        sharedObserver?.unobserve(target);
        callback?.(index);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -20px 0px" },
  );
};

const getSharedObserver = (): IntersectionObserver => {
  if (!sharedObserver) {
    sharedObserver = createObserver();
  }
  return sharedObserver;
};

export const useOnIntersect = (
  elementRef: { current: HTMLElement | null },
  onIntersect: (staggerIndex: number) => void,
  enabled = true,
): void => {
  const onIntersectRef = useRef(onIntersect);

  useEffect(() => {
    onIntersectRef.current = onIntersect;
  });

  useEffect(() => {
    const element = elementRef.current;
    if (!element || !enabled) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      onIntersectRef.current(0);
      return;
    }

    const callback = (staggerIndex: number): void => {
      onIntersectRef.current(staggerIndex);
    };

    callbacks.set(element, callback);
    getSharedObserver().observe(element);

    return (): void => {
      callbacks.delete(element);
      getSharedObserver().unobserve(element);
    };
  }, [elementRef, enabled]);
};
