import type { ManifestTransform } from "workbox-build";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { injectManifest } from "workbox-build";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SW_PATH = path.join(DIST, "sw.js");
const OFFLINE_FILES = ["offline/index.html", "pt/offline/index.html"];
const OFFLINE_ROUTES = ["/offline/", "/pt/offline/"];

if (!fs.existsSync(SW_PATH)) {
  console.error(`[sw-manifest] ${SW_PATH} not found — run vite build first`);
  process.exit(1);
}

for (const file of OFFLINE_FILES) {
  if (!fs.existsSync(path.join(DIST, file))) {
    console.error(`[sw-manifest] ${path.join(DIST, file)} not found — run SSG first`);
    process.exit(1);
  }
}

/* Vite emits hashed assets; everything else needs a revision to bust the cache. */
const HASHED_ASSET = /^assets\/.*\.[A-Za-z0-9_-]{8}\.[a-z0-9]+$/;

/* SSG writes offline/index.html files, while the service worker serves /offline/ routes. */
const mapOfflineRoutes: ManifestTransform = (entries) => {
  const manifest = entries.map((entry) =>
    entry.url.endsWith("offline/index.html")
      ? { ...entry, url: `/${entry.url.replace(/index\.html$/, "")}` }
      : entry,
  );
  const missing = OFFLINE_ROUTES.filter((route) => !manifest.some((entry) => entry.url === route));

  if (missing.length > 0) {
    throw new Error(`Missing offline page(s) in the precache manifest: ${missing.join(", ")}`);
  }

  return { manifest, warnings: [] };
};

try {
  const result = await injectManifest({
    swSrc: SW_PATH,
    swDest: SW_PATH,
    globDirectory: DIST,
    globPatterns: [
      "assets/**/*.{js,css,svg,webp,woff2}",
      "assets/manifest/*.png",
      "manifest.webmanifest",
      ...OFFLINE_FILES,
    ],
    dontCacheBustURLsMatching: HASHED_ASSET,
    manifestTransforms: [mapOfflineRoutes],
  });

  for (const warning of result.warnings) {
    console.warn(`[sw-manifest] ${warning}`);
  }

  console.info(`[sw-manifest] Injected ${result.count} precache entries (${result.size} bytes)`);
} catch (error) {
  console.error("[sw-manifest] Failed to inject the precache manifest:", error);
  process.exit(1);
}
