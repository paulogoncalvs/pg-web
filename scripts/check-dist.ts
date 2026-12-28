import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

import { baseUrl } from "../src/config/global/constants.ts";
import routesConfig from "../src/config/routes/index.ts";

const DIST = path.resolve("dist");
const JS_GZIP_BUDGET = 160 * 1024;
const JS_RAW_BUDGET = 420 * 1024;

const errors: string[] = [];
const fail = (message: string): void => {
  errors.push(message);
};

const read = (file: string): string => fs.readFileSync(path.join(DIST, file), "utf-8");
const exists = (file: string): boolean => fs.existsSync(path.join(DIST, file));

const requiredRootFiles = [
  "index.html",
  "404/index.html",
  "offline/index.html",
  "sitemap.xml",
  "feed.xml",
  "blog-search.json",
  "sw.js",
  "manifest.webmanifest",
];

for (const file of requiredRootFiles) {
  if (!exists(file)) {
    fail(`missing static output: dist/${file}`);
  }
}

const routeEntries = Object.entries(routesConfig);
const blogPostEntries = routeEntries.filter(
  ([, config]) => config.templateParameters.View === "BlogPost",
);
const blogSlugs = new Set(
  blogPostEntries
    .map(([, config]) => config.templateParameters.url.split("/").filter(Boolean).pop())
    .filter((slug): slug is string => Boolean(slug)),
);

for (const [route, config] of routeEntries) {
  if (!exists(config.filename)) {
    fail(`route ${route} has no HTML at dist/${config.filename}`);
    continue;
  }

  const html = read(config.filename);
  const canonical = html.match(/<link[^>]*rel="canonical"[^>]*>/)?.[0] ?? "";
  const canonicalHref = canonical.match(/href="([^"]+)"/)?.[1];
  const expectedUrl = `${baseUrl.replace(/\/+$/, "")}${route}`;

  if (!canonicalHref) {
    fail(`route ${route} has no canonical link`);
  } else if (canonicalHref !== expectedUrl) {
    fail(`route ${route} canonical is ${canonicalHref}, expected ${expectedUrl}`);
  }

  if (!/<main\b[^>]*\bid="main-content"/.test(html)) {
    fail(`route ${route} is missing the main-content landmark`);
  }

  const h1Count = (html.match(/<h1\b/g) ?? []).length;
  if (h1Count !== 1) {
    fail(`route ${route} has ${h1Count} h1 elements, expected 1`);
  }

  if (/(?:src|href)="\/src\//.test(html)) {
    fail(`route ${route} has an unresolved /src/ asset reference`);
  }

  const metaTags = [...html.matchAll(/<meta\b[^>]*>/g)].map((match) => match[0]);
  const descriptionTag = metaTags.find((tag) => /\bname="description"/.test(tag));
  const description = descriptionTag?.match(/\bcontent="([^"]*)"/)?.[1] ?? "";

  if (!description) {
    fail(`route ${route} has no meta description`);
  } else if (description.length < 60 || description.length > 180) {
    fail(`route ${route} meta description is ${description.length} characters`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
  const duplicateIds = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  if (duplicateIds.length > 0) {
    fail(`route ${route} has duplicate ids: ${duplicateIds.join(", ")}`);
  }

  for (const image of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\ssrc="/.test(image)) {
      fail(`route ${route} has an image without src: ${image.slice(0, 80)}`);
      continue;
    }
    if (/\ssrc="data:/.test(image)) {
      fail(`route ${route} has a placeholder image source: ${image.slice(0, 80)}`);
    }
    if (!/\salt(?=[=\s/>])/.test(image)) {
      fail(`route ${route} has an image without alt: ${image.slice(0, 80)}`);
    }
    if (!/\swidth="/.test(image) || !/\sheight="/.test(image)) {
      fail(`route ${route} has an image without dimensions: ${image.slice(0, 80)}`);
    }
  }

  const robotsTag = metaTags.find((tag) => /\bname="robots"/.test(tag));
  if (
    (route.endsWith("/404/") || route.endsWith("/offline/")) &&
    !(robotsTag && /\bcontent="[^"]*noindex/.test(robotsTag))
  ) {
    fail(`route ${route} should be noindex`);
  }

  const schema = html.match(
    /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];

  if (!schema) {
    fail(`route ${route} has no JSON-LD`);
  } else {
    try {
      JSON.parse(schema);
    } catch {
      fail(`route ${route} has invalid JSON-LD`);
    }
  }

  const assetRefs = [...html.matchAll(/(?:src|href)="(\/assets\/[^"?#]+)"/g)].map(
    (match) => match[1],
  );
  for (const match of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const candidate of match[1].split(",")) {
      const src = candidate.trim().split(/\s+/)[0]?.split(/[?#]/)[0];
      if (src?.startsWith("/assets/")) {
        assetRefs.push(src);
      }
    }
  }

  for (const asset of new Set(assetRefs)) {
    if (!exists(asset.slice(1))) {
      fail(`route ${route} references missing asset ${asset}`);
    }
  }
}

if (exists("sitemap.xml")) {
  const sitemap = read("sitemap.xml");

  for (const [route] of routeEntries) {
    if (route.endsWith("/404/") || route.endsWith("/offline/") || /\/page\/\d+\/$/.test(route)) {
      continue;
    }

    const url = `${baseUrl.replace(/\/+$/, "")}${route}`;
    if (!sitemap.includes(`<loc>${url}</loc>`)) {
      fail(`sitemap is missing ${url}`);
    }
  }
}

if (exists("feed.xml")) {
  const feed = read("feed.xml");
  const feedItems = (feed.match(/<item>/g) ?? []).length;

  if (feedItems !== blogSlugs.size) {
    fail(`feed.xml has ${feedItems} items, expected ${blogSlugs.size}`);
  }
}

if (exists("blog-search.json")) {
  const index = JSON.parse(read("blog-search.json")) as {
    version?: number;
    posts?: Array<{ body?: string }>;
  };

  if (index.version !== 1 || !Array.isArray(index.posts)) {
    fail("blog-search.json has an unexpected shape");
  } else if (index.posts.length !== blogSlugs.size) {
    fail(`blog-search.json has ${index.posts.length} posts, expected ${blogSlugs.size}`);
  } else if (index.posts.some((post) => !post.body)) {
    fail("blog-search.json is missing body text");
  }
}

for (const [, config] of blogPostEntries) {
  const params = config.templateParameters;
  const slug = params.url.split("/").filter(Boolean).pop();
  const image = path.join(DIST, "assets", "img", "og", params.lang, `${slug}.png`);

  if (!slug || !fs.existsSync(image)) {
    fail(`missing OG image for ${params.url}`);
    continue;
  }

  const buffer = fs.readFileSync(image);
  if (buffer.length < 1024 || buffer.subarray(1, 4).toString("ascii") !== "PNG") {
    fail(`invalid OG image for ${params.url}`);
  }

  if (exists(config.filename)) {
    const html = read(config.filename);
    const ogImageTag = [...html.matchAll(/<meta\b[^>]*>/g)]
      .map((match) => match[0])
      .find((tag) => /\bproperty="og:image"/.test(tag));
    const ogImage = ogImageTag?.match(/\bcontent="([^"]+)"/)?.[1];
    const expectedImage = `${baseUrl.replace(/\/+$/, "")}/assets/img/og/${params.lang}/${slug}.png`;

    if (ogImage !== expectedImage) {
      fail(`route ${params.url} og:image is ${ogImage ?? "missing"}, expected ${expectedImage}`);
    }
  }
}

const manifest = JSON.parse(read(".vite/manifest.json")) as Record<
  string,
  { file?: string; isDynamicEntry?: boolean }
>;
const blogPostChunks = new Set(
  Object.entries(manifest)
    .filter(
      ([source, entry]) =>
        entry.isDynamicEntry && /^src\/pages\/Blog\/posts\/[^/]+\/index\.mdx$/.test(source),
    )
    .map(([, entry]) => entry.file)
    .filter((file): file is string => Boolean(file)),
);

// Post bodies are content, lazily loaded per route. The budget guards app code.
const jsFiles = fs
  .readdirSync(path.join(DIST, "assets", "js"))
  .filter((file) => file.endsWith(".js") && !blogPostChunks.has(`assets/js/${file}`))
  .map((file) => fs.readFileSync(path.join(DIST, "assets", "js", file)));

const jsRaw = jsFiles.reduce((total, file) => total + file.length, 0);
const jsGzip = jsFiles.reduce((total, file) => total + gzipSync(file).length, 0);

if (jsRaw > JS_RAW_BUDGET) {
  fail(`JS raw size is ${jsRaw} bytes, over the ${JS_RAW_BUDGET} byte budget`);
}

if (jsGzip > JS_GZIP_BUDGET) {
  fail(`JS gzip size is ${jsGzip} bytes, over the ${JS_GZIP_BUDGET} byte budget`);
}

if (errors.length > 0) {
  console.error(`[check-dist] ${errors.length} problem(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.info(
  `[check-dist] ${routeEntries.length} routes, ${jsFiles.length} JS chunks, ${jsRaw} bytes raw / ${jsGzip} bytes gzip`,
);
