import { useEffect } from "preact/hooks";

import type { StoreContextAction } from "@/modules/store/context";

import {
  COLOR_SCHEME_QUERY,
  type Theme,
  applyTheme,
  getPrefersScheme,
  getSavedTheme,
} from "@/modules/theme";

export const useStoreTheme = (
  theme: Theme,
  dispatch: (action: StoreContextAction) => void,
): void => {
  useEffect(() => {
    const matchMedia = window.matchMedia(COLOR_SCHEME_QUERY);
    const handler = (): void => {
      if (getSavedTheme() !== null) {
        return;
      }

      dispatch({
        payload: { theme: getPrefersScheme() },
        type: "SET_THEME",
      });
    };

    matchMedia.addEventListener("change", handler);

    return (): void => {
      matchMedia.removeEventListener("change", handler);
    };
  }, [dispatch]);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);
};
