import type { FunctionalComponent } from "preact";

import { useContext, useEffect, useRef } from "preact/hooks";

import { baseUrl } from "@/config/global/constants";
import { getRouteStructuredData, structuredData } from "@/config/global/schema";
import { configMetas } from "@/config/global/seo";
import routesConfig from "@/config/routes";
import { localizePath, stripLanguagePrefix } from "@/modules/language";
import { useRouterLocation } from "@/modules/router";
import { StoreContext } from "@/modules/store";

const cleanBaseUrl = baseUrl.replace(/\/+$/, "");
const IMAGE_META_KEYS = new Set(["og:image", "twitter:image"]);

const metaKey = (attributes: Record<string, string> | undefined): string | undefined =>
  attributes?.name ?? attributes?.property;

const isImageMeta = (key: string | undefined): boolean => Boolean(key && IMAGE_META_KEYS.has(key));

const createMeta = (attributes: Record<string, string>, managedBy: string): HTMLMetaElement => {
  const el = document.createElement("meta");
  Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
  el.setAttribute(managedBy, "true");
  return el;
};

export const HeadUpdater: FunctionalComponent = (): null => {
  const [pathname] = useRouterLocation();
  const { lang } = useContext(StoreContext);
  const previousRouteMetaKeys = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const normalizedPath = (pathname ?? window.location.pathname).replace(/\/+$/, "/");

    // Derive route key from current path and language:
    // strip any existing language prefix, then re-prefix with active lang
    const basePath = stripLanguagePrefix(normalizedPath);
    const routeKey = localizePath(basePath, lang);
    const routeConfig = routesConfig[routeKey];
    const templateParameters = routeConfig?.templateParameters;
    const head = templateParameters?.head;

    const schema = routeConfig ? getRouteStructuredData(routeConfig) : structuredData;
    let schemaScript = document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"][data-route-schema="true"]',
    );
    if (!schemaScript) {
      schemaScript = document.createElement("script");
      schemaScript.type = "application/ld+json";
      schemaScript.dataset.routeSchema = "true";
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(schema).replace(/</g, "\\u003c");

    if (head?.title) {
      document.title = head.title;
    }

    const routeMetas = head?.metas ?? [];
    const routeMetaKeys = new Set(
      routeMetas
        .map((meta) => metaKey(meta.attributes))
        .filter((key): key is string => Boolean(key)),
    );
    const globalMetaKeys = new Set(
      configMetas
        .map((meta) => metaKey(meta.attributes))
        .filter((key): key is string => Boolean(key)),
    );

    // Remove managed tags and the static tags they replace, so a route can never
    // stack a second og:image or leave an article meta behind on navigation.
    document
      .querySelectorAll("meta[data-route-meta], meta[data-global-meta]")
      .forEach((el) => el.remove());
    document.querySelectorAll("meta[name], meta[property]").forEach((el) => {
      const key = el.getAttribute("name") ?? el.getAttribute("property");
      if (
        key &&
        (globalMetaKeys.has(key) ||
          routeMetaKeys.has(key) ||
          previousRouteMetaKeys.current.has(key))
      ) {
        el.remove();
      }
    });

    for (const meta of configMetas) {
      const key = metaKey(meta.attributes);
      if (!key || routeMetaKeys.has(key)) {
        continue;
      }

      const attributes = { ...(meta.attributes ?? {}) };
      if (meta.path && !attributes.content) {
        attributes.content = meta.path;
      }
      if (attributes.content?.startsWith("/") && isImageMeta(key)) {
        attributes.content = `${cleanBaseUrl}${attributes.content}`;
      }

      document.head.appendChild(createMeta(attributes, "data-global-meta"));
    }

    for (const meta of routeMetas) {
      if (meta.attributes) {
        document.head.appendChild(createMeta(meta.attributes, "data-route-meta"));
      }
    }

    previousRouteMetaKeys.current = routeMetaKeys;

    // Route links (canonical, hreflang) are replaced on every navigation;
    // global links (fonts, icons, feed) are left in place.
    document.querySelectorAll("link[data-route-link]").forEach((el) => el.remove());

    for (const link of head?.links ?? []) {
      if (!link.attributes?.rel || !link.attributes?.href) {
        continue;
      }

      const el = document.createElement("link");
      Object.entries(link.attributes).forEach(([key, value]) => el.setAttribute(key, value));
      el.setAttribute("data-route-link", "true");
      document.head.appendChild(el);
    }
  }, [pathname, lang]);

  return null;
};
