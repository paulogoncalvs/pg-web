import { useContext } from "preact/hooks";

import { StoreContext } from "../store/context.ts";

export enum Language {
  pt = "pt",
  en = "en",
}

export const isValidLanguage = (lang: string): boolean => lang in Language;

export const LANGUAGE_DEFAULT = Language.en;

export const getLanguagePrefix = (lang: Language = LANGUAGE_DEFAULT): string =>
  lang === LANGUAGE_DEFAULT ? "" : `/${lang}`;

/* Only internal paths are localized; external URLs are returned untouched. */
export const localizePath = (path: string, lang: Language = LANGUAGE_DEFAULT): string => {
  const prefix = getLanguagePrefix(lang);

  if (!prefix || !path.startsWith("/") || path.startsWith("//")) {
    return path;
  }

  if (path === prefix || path.startsWith(`${prefix}/`)) {
    return path;
  }

  return `${prefix}${path}`;
};

export const stripLanguagePrefix = (path: string): string => {
  const match = path.match(/^\/([a-zA-Z]{2})(?=\/|$)/);

  if (!match || !isValidLanguage(match[1])) {
    return path;
  }

  return path.slice(match[0].length) || "/";
};

export const rawSetLanguage = (language: Language): void => {
  if (typeof window === "undefined") {
    return;
  }

  window.document.documentElement.setAttribute("lang", language);
};

export const useLanguage = (): {
  lang: Language;
  setLanguage(lang: Language): void;
} => {
  const { lang = LANGUAGE_DEFAULT, dispatch } = useContext(StoreContext);

  return {
    lang,
    setLanguage: (language): void => {
      dispatch({
        payload: { lang: language },
        type: "SET_LANGUAGE",
      });
    },
  };
};
