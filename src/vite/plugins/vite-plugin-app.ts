import type { HtmlTagDescriptor, Plugin } from "vite";

import { createElement } from "preact";
import { renderToStaticMarkup } from "preact-render-to-string";

import { baseUrl, globalTitle } from "../../config/global/constants.ts";
import { getRouteStructuredData, structuredData } from "../../config/global/schema.ts";
import { configMetas, configLinks, type Meta, type Link } from "../../config/global/seo.ts";
import routesConfig from "../../config/routes/index.ts";
import { Language } from "../../modules/language/index.ts";
import { strScript } from "../templates/html/scripts.ts";
import { serializeJson } from "../utils/html.ts";
import { resolveIconsDir, SPRITE_FILENAME } from "../utils/shared.ts";
import { transformSvgToSymbol } from "../utils/svg.ts";
import { generateSprite } from "./sprite.ts";

/* ---------------------------------- */
/* helpers                            */
/* ---------------------------------- */
const createStore = (url: string, lang: string, sprite: string) => ({
  url,
  lang,
  filenames: { sprite },
});

const metasToTags = (metas: Meta[], absoluteImageUrls: boolean): HtmlTagDescriptor[] =>
  metas.map((m) => {
    const attrs = { ...(m.attributes ?? {}) };

    if (m.path && !attrs.content) {
      attrs.content = m.path;
    }

    const metaKey = attrs.property ?? attrs.name;
    if (
      absoluteImageUrls &&
      attrs.content?.startsWith("/") &&
      (metaKey === "og:image" || metaKey === "twitter:image")
    ) {
      attrs.content = `${baseUrl.replace(/\/+$/, "")}${attrs.content}`;
    }

    return { tag: "meta", attrs, injectTo: "head" };
  });

const linksToTags = (links: Link[]): HtmlTagDescriptor[] =>
  links.map((l) => ({ tag: "link", attrs: l.attributes ?? {}, injectTo: "head" }));

/* ---------------------------------- */
/* plugin                             */
/* ---------------------------------- */
export function appPlugin(mode: string): Plugin {
  const prod = mode === "production" || mode === "test";

  let spriteUrl = `/assets/img/${SPRITE_FILENAME}`;
  let devSpriteCache: string | null = null;
  let isBuild = false;

  const ssrCache = new Map<string, string>();

  return {
    name: "vite-plugin-app",

    configResolved(config) {
      isBuild = config.command === "build";
    },

    transform(code, id) {
      return id.endsWith(".svg") && id.includes("/assets/icons/")
        ? transformSvgToSymbol(code, id)
        : code;
    },

    buildStart() {
      if (!prod || !isBuild) {
        return;
      }

      const spriteContent = generateSprite(resolveIconsDir());
      // emit sprite as asset
      const refId = this.emitFile({ type: "asset", name: "sprite.svg", source: spriteContent });
      // get hashed file name after build
      spriteUrl = `/${this.getFileName(refId)}`;
    },

    configureServer(server) {
      if (prod) {
        return;
      }

      devSpriteCache ||= generateSprite(resolveIconsDir());
      server.middlewares.use((req, res, next) => {
        if (req.url !== spriteUrl) {
          return next();
        }
        res.setHeader("Content-Type", "image/svg+xml");
        res.end(devSpriteCache!);
      });
    },

    handleHotUpdate({ file }) {
      if (prod) {
        return;
      }

      const exts = [".ts", ".tsx", ".css", ".svg", ".md", ".mdx"];
      if (!exts.some((ext) => file.endsWith(ext))) {
        return;
      }

      // Clear SSR cache on file changes - triggers fresh SSR on next request
      ssrCache.clear();

      // Regenerate sprite if icons changed
      if (file.includes("/assets/icons/")) {
        devSpriteCache = generateSprite(resolveIconsDir());
      }
    },

    async transformIndexHtml(html, ctx) {
      if (!ctx.server) {
        return;
      }

      const url = ctx.originalUrl?.split("?")[0].split("#")[0] ?? "/";
      const search = ctx.originalUrl?.includes("?")
        ? `?${ctx.originalUrl.split("?")[1]?.split("#")[0] ?? ""}`
        : "";
      const template = routesConfig[url]?.templateParameters;
      const routeConfig = routesConfig[url];
      const routeSchema = routeConfig ? getRouteStructuredData(routeConfig) : structuredData;

      const lang = template?.lang ?? Language.en;
      const title = template?.head?.title ?? globalTitle;

      const cacheKey = `${url}:${lang}:${search}`;
      let appHtml = ssrCache.get(cacheKey) ?? "";

      if (!appHtml) {
        try {
          // Load sequentially: concurrent fetchModule calls can race in Vite's SSR runner.
          const { App } = await ctx.server.ssrLoadModule("/src/App.tsx");
          const { RouterPage: SSR_RouterPage } = await ctx.server.ssrLoadModule(
            "/src/modules/router/pages.ssr.tsx",
          );
          const { setTranslations } = await ctx.server.ssrLoadModule("/src/modules/i18n/index.ts");

          const i18nModule = (await ctx.server.ssrLoadModule("/src/config/i18n/index.ts")) as {
            languageLoaders: Record<string, () => Promise<{ default: Record<string, string> }>>;
          };

          const entries: Record<string, Record<string, string>> = {};
          for (const [code, loader] of Object.entries(i18nModule.languageLoaders)) {
            // oxlint-disable-next-line no-await-in-loop
            const mod = await loader();
            entries[code] = mod.default;
          }
          setTranslations(entries);
          const store = createStore(ctx.originalUrl ?? url, lang, spriteUrl);
          appHtml = renderToStaticMarkup(createElement(App, { store, routerPage: SSR_RouterPage }));
          ssrCache.set(cacheKey, appHtml);
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Unknown error";
          appHtml = `<!-- SSR failed: ${msg} -->`;
          console.error(`[vite-plugin-app] SSR failed for ${url}:`, e);
          if (import.meta.env.PROD) {
            throw e;
          }
        }
      }

      const routeMetaKeys = new Set(
        (template?.head?.metas ?? [])
          .map((m) => m.attributes?.name ?? m.attributes?.property)
          .filter((k): k is string => Boolean(k)),
      );
      const filteredGlobalMetas = configMetas.filter((m) => {
        const name = m.attributes?.name;
        const prop = m.attributes?.property;
        return (!name || !routeMetaKeys.has(name)) && (!prop || !routeMetaKeys.has(prop));
      });
      const allMetas = [...filteredGlobalMetas, ...(template?.head?.metas ?? [])];
      let allLinks = [...configLinks, ...(template?.head?.links ?? [])];

      if (!prod) {
        allLinks = allLinks.filter((link) => link.attributes?.rel !== "preload");
      }

      const store = createStore(url, lang, spriteUrl);

      const tags: HtmlTagDescriptor[] = [
        { tag: "title", children: title, injectTo: "head" },
        ...metasToTags(allMetas, prod),
        ...linksToTags(allLinks),
        { tag: "script", children: strScript(store), injectTo: "head" },
        {
          tag: "script",
          attrs: { type: "application/ld+json", "data-route-schema": "true" },
          children: serializeJson(routeSchema),
          injectTo: "head",
        },
        { tag: "div", attrs: { id: "root" }, children: appHtml, injectTo: "body" },
      ];

      return { html, tags };
    },
  };
}
