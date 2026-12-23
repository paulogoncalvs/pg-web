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

    // Fallback if the entry module fails to load: keep the prerendered page usable.
    window.addEventListener("load", (): void => {
      root.classList.add("app-ready");
      root.classList.remove("initial-loading");
    });

    if (window.localStorage) {
      if (window.localStorage.getItem("cookie-consent")) {
        root.classList.add("cookie-consent-set");
      }

      const ct = window.localStorage.getItem("color-theme");
      if (ct) {
        root.classList.add(ct);
      } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        // Mirror getInitialTheme() so the first paint and boot loader match.
        root.classList.add("dark");
      }

      const fs = window.localStorage.getItem("font-size");
      if (fs === "large") {
        root.classList.add("font-large");
      }

      // Mirror getInitialAnimations() so content revealed by scroll animations
      // is visible from the first paint instead of waiting for hydration.
      const an = window.localStorage.getItem("animations");
      if (
        an === "false" ||
        (an !== "true" && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      ) {
        root.classList.add("animations-off");
      }
    }
  }
};

export const strScript = (store: PageStore = {}): string =>
  `window.STORE=${JSON.stringify(store)};(${iifeScript})()`;
