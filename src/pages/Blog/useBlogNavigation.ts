import { useCallback } from "preact/hooks";

import { useLinkNavigation } from "@/hooks/useLinkNavigation";

/* Opens a post while remembering the list state so the back link can return to it. */
export const useBlogNavigation = () => {
  const { navigateTo } = useLinkNavigation();

  const openPost = useCallback(
    (event: Event, href: string) => {
      navigateTo(event, href, {
        state: { from: window.location.pathname + window.location.search },
      });
    },
    [navigateTo],
  );

  const backToBlog = useCallback(
    (event: Event, blogHref: string) => {
      const from = (history.state as { from?: unknown } | null)?.from;
      const href = typeof from === "string" && from.includes("/blog/") ? from : blogHref;

      navigateTo(event, href);
    },
    [navigateTo],
  );

  return { openPost, backToBlog, navigateTo };
};
