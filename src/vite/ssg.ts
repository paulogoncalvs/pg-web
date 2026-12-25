import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createElement } from "preact";
import { renderToStaticMarkup } from "preact-render-to-string";
import { createServer } from "vite";

import type { RouteConfig } from "@/config/routes";

import { getRouteStructuredData } from "@/config/global/schema";

import { HtmlTemplate } from "./templates/html/index.tsx";
import { renderLinks, renderMetas } from "./utils/meta";
import { resolveDistDir } from "./utils/shared";

/* ---------------------------------- */
/* paths                              */
/* ---------------------------------- */
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const distDir = resolveDistDir();

const getOutputPath = (route: string) =>
  route === "/" ? path.join(distDir, "index.html") : path.join(distDir, route, "index.html");

/* ---------------------------------- */
/* manifest & hashed assets           */
/* ---------------------------------- */
interface ManifestEntry {
  file: string;
  src?: string;
  css?: string[];
  imports?: string[];
  isEntry?: boolean;
}

const manifest: Record<string, ManifestEntry> = JSON.parse(
  fs.readFileSync(path.join(distDir, ".vite", "manifest.json"), "utf-8"),
);

const srcToHashed: Record<string, string> = {};
let css = "";
let sprite = "";

for (const entry of Object.values(manifest)) {
  if (entry.src) {
    srcToHashed[`/${entry.src}`] = `/${entry.file}`;
  }
  if (entry.css?.[0]) {
    css = `/${entry.css[0]}`;
  }
  if (entry.file.startsWith("assets/img/sprite") && entry.file.endsWith(".svg")) {
    sprite = `/${entry.file}`;
  }
}

const srcEntries = Object.entries(srcToHashed);

/* ---------------------------------- */
/* config                             */
/* ---------------------------------- */
const globalConfig = (
  await import(pathToFileURL(path.join(rootDir, "src/config/global/index")).href)
).default as {
  baseUrl: string;
  title: string;
  metas: Array<{ path?: string; attributes?: Record<string, string> }>;
  links: Array<{ attributes?: Record<string, string>; path?: string }>;
};

const vite = await createServer({
  root: rootDir,
  mode: "production",
  base: "/",
  // SSG loads modules through SSR only: skip the dev client optimizer/HMR
  // pipeline, which is slow and can contend with a running dev server.
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: "custom",
});

// Load sequentially: concurrent fetchModule calls can race in Vite's SSR runner.
const { App } = await vite.ssrLoadModule("/src/App.tsx");
const { RouterPage: SSR_RouterPage } = await vite.ssrLoadModule(
  "/src/modules/router/pages.ssr.tsx",
);
const { setTranslations } = await vite.ssrLoadModule("/src/modules/i18n/index.ts");

const i18nModule = (await vite.ssrLoadModule("/src/config/i18n/index.ts")) as {
  languageLoaders: Record<string, () => Promise<{ default: Record<string, string> }>>;
};

const entries: Record<string, Record<string, string>> = {};
for (const [code, loader] of Object.entries(i18nModule.languageLoaders)) {
  // oxlint-disable-next-line no-await-in-loop
  const mod = await loader();
  entries[code] = mod.default;
}
setTranslations(entries);

const routesConfig = (
  await import(pathToFileURL(path.join(rootDir, "src/config/routes/index")).href)
).default as Record<string, RouteConfig>;

console.info("SSG routes:", Object.keys(routesConfig));

const entry = srcToHashed["/index.html"] ?? "";

/* ---- shared chunk preloads ---- */
const mainEntryKey = Object.keys(manifest).find((key) => manifest[key].src === "index.html");
const entryImports = mainEntryKey ? (manifest[mainEntryKey]?.imports ?? []) : [];
const chunkPreloadLinks = entryImports
  .map((key) => {
    const chunk = manifest[key];
    return chunk ? `<link rel="modulepreload" href="/${chunk.file}">` : "";
  })
  .join("");

/* ---------------------------------- */
/* asset resolvers                     */
/* ---------------------------------- */
const ASSET_PREFIXES = ["/assets/", "assets/", "/src/", "src/"];
const EXCLUDED_PATHS = ["/manifest.webmanifest", "manifest.webmanifest"];

const resolvePath = (p?: string): string | undefined => {
  if (!p) {
    return p;
  }
  const normalized = p.startsWith("/") ? p : `/${p}`;
  if (EXCLUDED_PATHS.some((excluded) => normalized === excluded || normalized.endsWith(excluded))) {
    return p;
  }
  if (!ASSET_PREFIXES.some((prefix) => p.startsWith(prefix))) {
    return p;
  }

  const exact = srcEntries.find(([key]) => key === normalized);
  if (exact) {
    return exact[1];
  }

  const basename = normalized.split("/").pop()?.split(".")[0];

  return srcEntries.find(([key]) => key.includes(basename ?? ""))?.[1] ?? p;
};

const resolveItem = (item: {
  path?: string;
  property?: string;
  attributes?: Record<string, string>;
}) => {
  const attrs: Record<string, string> = {};
  const metaKey = item.attributes?.property ?? item.attributes?.name;
  const isImageMeta = metaKey === "og:image" || metaKey === "twitter:image";

  for (const [k, v] of Object.entries(item.attributes ?? {})) {
    if (v !== null) {
      // Social images are emitted at stable paths, so they must not be matched
      // against the manifest by basename (that picked up unrelated post assets).
      const shouldResolve = k === "href" || k === "src" || (k === "content" && !isImageMeta);
      attrs[k] = shouldResolve ? (resolvePath(v) ?? v) : v;
    }
  }

  const resolvedPath = item.path && (isImageMeta ? item.path : resolvePath(item.path));
  if (resolvedPath && (item.property || attrs.property || attrs.name)) {
    attrs.content = resolvedPath;
  }

  if (attrs.content?.startsWith("/") && isImageMeta) {
    attrs.content = `${globalConfig.baseUrl.replace(/\/+$/, "")}${attrs.content}`;
  }

  return { ...item, attributes: Object.keys(attrs).length ? attrs : undefined };
};

/* ---------------------------------- */
/* render page                         */
/* ---------------------------------- */
function renderPage(
  appHtml: string,
  route: string,
  lang: string,
  title: string,
  pageMetas?: Array<{ attributes?: Record<string, string> }>,
  pageLinks?: Array<{ attributes?: Record<string, string> }>,
  routeStructuredData?: ReturnType<typeof getRouteStructuredData>,
) {
  const canonicalUrl = `${globalConfig.baseUrl}${route === "/" ? "" : route}`;

  const routeMetaKeys = new Set(
    (pageMetas ?? []).map((m) => m.attributes?.name ?? m.attributes?.property).filter(Boolean),
  );
  const filteredGlobalMetas = globalConfig.metas.filter(
    (m) => !routeMetaKeys.has(m.attributes?.name) && !routeMetaKeys.has(m.attributes?.property),
  );
  const allMetas = [...filteredGlobalMetas, ...(pageMetas ?? [])];
  const metas = renderMetas(allMetas.map(resolveItem));
  const allLinks = [...globalConfig.links, ...(pageLinks ?? [])];
  const links = renderLinks(allLinks.map(resolveItem));

  const jsScript = entry ? `<script type="module" src="${entry}"></script>` : "";
  const cssLink = css ? `<link rel="stylesheet" href="${css}">` : "";
  const cssPreloadLink = css ? `<link rel="preload" href="${css}" as="style">` : "";
  const jsPreloadLink = entry ? `<link rel="modulepreload" href="${entry}">` : "";
  const manifestLink = `<link rel="manifest" href="/manifest.webmanifest">`;

  let html = HtmlTemplate({
    lang,
    url: route,
    title,
    sprite,
    canonicalUrl,
    store: { url: route, lang, filenames: { sprite } },
    metas,
    links: [cssPreloadLink, jsPreloadLink, chunkPreloadLinks, cssLink, links, manifestLink]
      .filter(Boolean)
      .join(""),
    structuredData: routeStructuredData,
    appHtml,
  });

  // replace only /src/ imports for hashed JS modules
  for (const [src, hashed] of srcEntries) {
    if (!src.startsWith("/src/")) {
      continue;
    }
    html = html.replace(new RegExp(src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), hashed);
  }

  return html.replace("</body>", `${jsScript}</body>`);
}

/* ---------------------------------- */
/* build SSG                           */
/* ---------------------------------- */
async function build() {
  console.info("[SSG] Starting pre-rendering...");
  let hasErrors = false;

  for (const [route, config] of Object.entries(routesConfig)) {
    console.info(`[SSG] Rendering ${route}...`);

    try {
      const store = { url: route, lang: config.templateParameters.lang, filenames: { sprite } };
      const appHtml = renderToStaticMarkup(
        createElement(App, { store, routerPage: SSR_RouterPage }),
      );

      const html = renderPage(
        appHtml,
        route,
        config.templateParameters.lang,
        config.templateParameters.head.title,
        config.templateParameters.head.metas,
        config.templateParameters.head.links,
        getRouteStructuredData(config),
      );

      const filePath = getOutputPath(route);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, html);

      console.info(`[SSG] Generated: ${filePath}`);
    } catch (error) {
      hasErrors = true;
      console.error(`[SSG] Failed to render ${route}:`, error);
    }
  }

  await vite.close();

  if (hasErrors) {
    throw new Error("[SSG] One or more routes failed to render");
  }

  console.info("[SSG] Pre-rendering complete!");
}

build().catch((err) => {
  console.error("[SSG] Fatal error:", err);
  process.exit(1);
});
