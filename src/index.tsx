/// <reference types="vite/client" />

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
import { reportWebVitalsToGA } from "@/modules/webVitals";
import { getBlogPostSlug } from "@/utils/blog";
import "@/styles/index.css";

// Pre-load the initial page chunk so lazy() resolves before hydration
const url = STORE.url || "/";
const view = getRouteView(url);

if (view === "BlogPost") {
  const slug = getBlogPostSlug(url);
  if (slug) {
    const [{ preloadBlogPost }] = await Promise.all([
      import("@/pages/Blog/posts"),
      preloadPage(view),
    ]);
    await preloadBlogPost(slug);
  } else {
    await preloadPage(view || "NotFound");
  }
} else {
  await preloadPage(view || "NotFound");
}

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

// Tracking
reportWebVitalsToGA();
