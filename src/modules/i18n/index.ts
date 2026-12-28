import type { VNode } from "preact";

import { useContext, useEffect, useMemo, useState } from "preact/hooks";

import { languageLoaders, type Translation } from "@/config/i18n";
import { LANGUAGE_DEFAULT, type Language } from "@/modules/language";
import { StoreContext } from "@/modules/store";

type TranslateParam = VNode | string;
type TranslationParams = Record<string, TranslateParam>;

const cache: Record<string, Translation | undefined> = {};

export const setTranslations = (entries: Record<string, Translation>): void => {
  for (const [lang, tr] of Object.entries(entries)) {
    cache[lang] = tr;
  }
};

export const preloadTranslation = async (lang: Language): Promise<boolean> => {
  if (cache[lang]) {
    return true;
  }
  const loader = languageLoaders[lang];
  if (!loader) {
    return false;
  }

  try {
    const mod = await loader();
    cache[lang] = mod.default;
    return true;
  } catch {
    return false;
  }
};

export const getAvailableLanguages = (): Language[] => Object.keys(languageLoaders) as Language[];

const getTranslation = (
  tr: Translation | undefined,
  key: string,
  params?: TranslationParams,
  convertToString?: boolean,
): TranslateParam | TranslateParam[] => {
  const text = tr?.[key] || cache[LANGUAGE_DEFAULT]?.[key] || key;

  if (params) {
    const transf = text
      .split(/(%\w+?%)/g)
      .map((value) => params[value.slice(1, -1)] || value)
      .filter(Boolean);

    return convertToString ? transf.join("") : transf;
  }

  return text;
};

export const useTranslate = () => {
  const { lang = LANGUAGE_DEFAULT } = useContext(StoreContext);
  const [loaded, setLoaded] = useState<{ lang: Language; translation: Translation } | null>(null);

  useEffect(() => {
    if (cache[lang]) {
      return;
    }

    let current = true;
    void preloadTranslation(lang).then((success) => {
      const translation = cache[lang];
      if (current && success && translation) {
        setLoaded({ lang, translation });
      }
    });

    return () => {
      current = false;
    };
  }, [lang]);

  const translation =
    cache[lang] ?? (loaded && loaded.lang === lang ? loaded.translation : undefined);

  return useMemo(
    () => ({
      l: lang,
      t: (key: string, params?: TranslationParams, convertToString = true) =>
        getTranslation(translation, key, params, convertToString) as string,
    }),
    [lang, translation],
  );
};
