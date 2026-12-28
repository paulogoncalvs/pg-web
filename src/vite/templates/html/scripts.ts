import { serializeJson } from "../../utils/html.ts";

const iifeScript = (): void => {
  if (typeof window !== "undefined") {
    const root = window.document.documentElement;
    root.classList.add("js");

    // Safety net: if any uncaught JS error occurs after the `.js` class is
    // added, reveal content that would otherwise stay hidden by animations.
    // Note: keep handlers anonymous — named functions are wrapped in
    // esbuild's `__name` helper when serialized via toString().
    window.addEventListener("error", (): void => {
      root.classList.add("js-error");
      root.classList.remove("initial-loading");
    });
    window.addEventListener("unhandledrejection", (): void => {
      root.classList.add("js-error");
      root.classList.remove("initial-loading");
    });

    // Only show the boot loader when hydration takes long enough to notice,
    // avoiding a spinner flash on fast loads.
    window.setTimeout((): void => {
      if (!root.classList.contains("app-ready") && !root.classList.contains("js-error")) {
        root.classList.add("initial-loading");
      }
    }, 300);

    // If the entry module never started, switch to the error/no-JS fallback
    // instead of enabling controls that never hydrated.
    window.addEventListener("load", (): void => {
      if (
        !root.classList.contains("js-hydrating") &&
        !root.classList.contains("app-ready") &&
        !root.classList.contains("js-error")
      ) {
        root.classList.add("js-error");
      }
      root.classList.remove("initial-loading");
    });

    let storedTheme: string | null = null;
    let storedConsent: string | null = null;
    let storedFontSize: string | null = null;
    let storedAnimations: string | null = null;

    try {
      const storage = window.localStorage;
      storedTheme = storage.getItem("color-theme");
      storedConsent = storage.getItem("cookie-consent");
      storedFontSize = storage.getItem("font-size");
      storedAnimations = storage.getItem("animations");
    } catch {
      // Storage can throw in private mode or sandboxed frames; use system prefs.
    }

    if (storedConsent === "granted" || storedConsent === "denied") {
      root.classList.add("cookie-consent-set");
    }

    // Mirror getSavedTheme()/getInitialTheme() so the first paint matches.
    if (storedTheme === "dark" || storedTheme === "light") {
      root.classList.add(storedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      root.classList.add("dark");
    }

    if (storedFontSize === "large") {
      root.classList.add("font-large");
    }

    // Mirror getInitialAnimations() so content revealed by scroll animations
    // is visible from the first paint instead of waiting for hydration.
    if (
      storedAnimations === "false" ||
      (storedAnimations !== "true" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      root.classList.add("animations-off");
    }
  }
};

export const strScript = (store: PageStore = {}): string =>
  `window.STORE=${serializeJson(store)};(${iifeScript})()`;
