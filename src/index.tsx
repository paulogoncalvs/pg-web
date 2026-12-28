/// <reference types="vite/client" />

// Let the inline boot script know the entry module started; the window `load`
// event can fire before the top-level awaits below finish.
document.documentElement.classList.add("js-hydrating");

// Must be the first import
if (import.meta.env.DEV) {
  await import("preact/debug");
}

import { hydrate } from "preact";

import { App } from "@/App";
import { getRouteView } from "@/config/routes";
import { preloadTranslation } from "@/modules/i18n";
import { LANGUAGE_DEFAULT } from "@/modules/language";
import { PWA_APPLY_UPDATE_EVENT, PWA_NEED_REFRESH_EVENT } from "@/modules/pwa";
import { preloadPage, RouterPage } from "@/modules/router/pages";
import { getBlogPostSlug } from "@/utils/blog";
import "@/styles/index.css";

// Pre-load the initial page chunk so lazy() resolves before hydration
const url = STORE.url || "/";
const view = getRouteView(url);

// The service worker serves the offline page for any failed navigation. Align the
// address bar before hydration so the router keeps rendering the offline view.
if (view === "Offline" && window.location.pathname !== url) {
  window.history.replaceState(window.history.state, "", url);
}

// Preload failures must not block hydration: the route and post views render their
// own loading and error states if a lazy chunk cannot load.
const preloads: Promise<unknown>[] = [];
if (view === "BlogPost") {
  const slug = getBlogPostSlug(url);
  if (slug) {
    preloads.push(
      import("@/pages/Blog/posts").then(({ preloadBlogPost }) => preloadBlogPost(slug)),
      preloadPage(view),
    );
  } else {
    preloads.push(preloadPage(view || "NotFound"));
  }
} else {
  preloads.push(preloadPage(view || "NotFound"));
}
await Promise.allSettled(preloads);

const initialLang = STORE.lang || LANGUAGE_DEFAULT;
await preloadTranslation(initialLang);

hydrate(<App store={STORE} routerPage={RouterPage} />, document.getElementById("root") as Element);

document.documentElement.classList.add("app-ready");
document.documentElement.classList.remove("initial-loading");

if (import.meta.env.DEV) {
  console.info(
    "%c🌀 Check https://github.com/paulogoncalvs/pg-web to view the code.",
    "font-size:16px;font-weight:bold;",
  );
}

// PWA - Register service worker and surface update prompts
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const { registerSW } = await import("virtual:pwa-register");
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      window.dispatchEvent(new Event(PWA_NEED_REFRESH_EVENT));
    },
  });

  window.addEventListener(PWA_APPLY_UPDATE_EVENT, () => {
    void updateSW(true);
  });
}
