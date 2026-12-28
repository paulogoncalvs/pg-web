import { useCallback } from "preact/hooks";
import { useLocation } from "wouter-preact";

import type { NavigateOptions } from "@/modules/router";

import { isModifiedClick } from "@/utils/isModifiedClick";

/* Client-side navigation that leaves modified clicks to the browser. */
export const useLinkNavigation = () => {
  const [, navigate] = useLocation();

  const navigateTo = useCallback(
    (event: Event, href: string, options?: NavigateOptions) => {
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
