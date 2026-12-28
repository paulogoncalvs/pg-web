import { useContext } from "preact/hooks";

import { StoreContext } from "@/modules/store/context";
import { readStorage, writeStorage } from "@/utils/storage";

export enum Theme {
  Dark = "dark",
  Light = "light",
}

export const THEME_DEFAULT = Theme.Dark;

const THEME_KEY = "color-theme";

export const COLOR_SCHEME_QUERY = `(prefers-color-scheme: ${THEME_DEFAULT})`;

export const getPrefersScheme = (defaultTheme: Theme = THEME_DEFAULT): Theme => {
  if (typeof window !== "undefined") {
    return window.matchMedia(COLOR_SCHEME_QUERY).matches ? Theme.Dark : Theme.Light;
  }

  return defaultTheme;
};

export const getSavedTheme = (): Theme | null => {
  const saved = readStorage(THEME_KEY);
  return saved === Theme.Dark || saved === Theme.Light ? saved : null;
};

export const getInitialTheme = (defaultTheme: Theme = THEME_DEFAULT): Theme =>
  getSavedTheme() ?? getPrefersScheme(defaultTheme);

export const applyTheme = (theme: Theme): void => {
  if (typeof window === "undefined") {
    return;
  }

  const root = window.document.documentElement;
  root.classList.remove(theme === Theme.Dark ? Theme.Light : Theme.Dark);
  root.classList.add(theme);
};

export const saveTheme = (theme: Theme): void => {
  writeStorage(THEME_KEY, theme);
};

export const useTheme = (): {
  theme: Theme;
  setTheme: (theme: Theme) => void;
} => {
  const { theme, dispatch } = useContext(StoreContext);

  return {
    setTheme: (newTheme): void => {
      saveTheme(newTheme);
      dispatch({
        payload: { theme: newTheme },
        type: "SET_THEME",
      });
    },
    theme,
  };
};
