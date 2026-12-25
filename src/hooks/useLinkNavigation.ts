import { useCallback } from "preact/hooks";
import { useLocation } from "wouter-preact";

import { isModifiedClick } from "@/utils/isModifiedClick";

/* Client-side navigation that leaves modified clicks to the browser. */
interface NavigationOptions {
  replace?: boolean;
  state?: unknown;
}

export const useLinkNavigation = () => {
  const [, navigate] = useLocation();

  const navigateTo = useCallback(
    (event: Event, href: string, options?: NavigationOptions) => {
      if (isModifiedClick(event)) {
        return;
      }

      event.preventDefault();
      navigate(href, options);
    },
    [navigate],
  );

  return { navigate, navigateTo };
};
