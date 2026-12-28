/// <reference lib="webworker" />

import type { PrecacheEntry } from "workbox-precaching";

import { ExpirationPlugin } from "workbox-expiration";
import { cleanupOutdatedCaches, matchPrecache, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst, NetworkOnly, StaleWhileRevalidate } from "workbox-strategies";

declare let self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<PrecacheEntry | string>;
};

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
});

precacheAndRoute(self.__WB_MANIFEST, {
  ignoreURLParametersMatching: [/^utm_/, /^fbclid$/],
});
cleanupOutdatedCaches();

registerRoute(
  new NavigationRoute(
    async ({ request }) => {
      try {
        return await fetch(request);
      } catch {
        const { pathname } = new URL(request.url);
        const offlineUrl = pathname.startsWith("/pt/") ? "/pt/offline/" : "/offline/";
        const offlinePage = (await matchPrecache(offlineUrl)) ?? (await matchPrecache("/offline/"));
        return offlinePage ?? Response.error();
      }
    },
    {
      denylist: [/^\/api\//, /^\/server\//],
    },
  ),
);

registerRoute(/^https:\/\/.*\.(server|api)\/.*/i, new NetworkOnly(), "GET");

registerRoute(
  /\.(?:png|jpg|jpeg|svg|webp|gif)$/i,
  new StaleWhileRevalidate({
    cacheName: "images",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
    ],
  }),
  "GET",
);

registerRoute(
  /\.(?:woff|woff2|ttf|otf)$/i,
  new CacheFirst({
    cacheName: "fonts",
    plugins: [
      new ExpirationPlugin({
        maxEntries: 30,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
    ],
  }),
  "GET",
);
