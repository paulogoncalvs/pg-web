import type { Plugin } from "vite";

import { Resvg } from "@resvg/resvg-js";
import fs from "node:fs";
import path from "node:path";
import subsetFont from "subset-font";

import routesConfig from "../../config/routes/index.ts";
import { resolveFromRoot } from "../utils/shared.ts";

const WIDTH = 1200;
const HEIGHT = 630;
const TITLE_MAX_CHARS = 30;
const TITLE_MAX_LINES = 3;
const FONT_DIR = resolveFromRoot("src/assets/fonts/original");
const FONT_CACHE_DIR = resolveFromRoot("node_modules/.cache/pg-web-og");
const FONT_TEXT =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÀÁÂÃÄÅÇÈÉÊËÌÍÎÏÑÒÓÔÕÖÙÚÛÜÝàáâãäåçèéêëìíîïñòóôõöùúûüýÿŒœŠšŽž…–—‘’“”";

const escapeXml = (value: string): string =>
  value.replace(/[<>&'"]/g, (character) => {
    switch (character) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      default:
        return "&quot;";
    }
  });

const wrapTitle = (title: string): string[] => {
  const words = title.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;

    if (next.length <= TITLE_MAX_CHARS || current === "") {
      current = next;
      continue;
    }

    lines.push(current);
    current = word;

    if (lines.length === TITLE_MAX_LINES) {
      current = "";
      break;
    }
  }

  if (lines.length < TITLE_MAX_LINES && current) {
    lines.push(current);
  }

  const consumed = lines.join(" ");
  const truncated = consumed !== words.join(" ");

  if (truncated) {
    const last = lines.at(-1) ?? "";
    lines[lines.length - 1] = `${last.slice(0, TITLE_MAX_CHARS - 1).trimEnd()}…`;
  }

  return lines;
};

const formatDate = (date: string | undefined, lang: string): string => {
  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat(lang === "pt" ? "pt-PT" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
};

const createOgSvg = ({
  title,
  date,
  tags,
  lang,
}: {
  title: string;
  date?: string;
  tags?: string[];
  lang: string;
}): string => {
  const lines = wrapTitle(title);
  const lineHeight = 74;
  const startY = 276;
  const tagLabel = (tags ?? []).map((tag) => `#${tag}`).join("  ");
  const dateLabel = escapeXml(formatDate(date, lang));

  const titleLines = lines
    .map(
      (line, index) =>
        `<text x="72" y="${startY + index * lineHeight}" font-family="Poppins" font-size="58" font-weight="700" fill="#fafaf9">${escapeXml(line)}</text>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0c0a09"/>
      <stop offset="0.55" stop-color="#1c1917"/>
      <stop offset="1" stop-color="#292524"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.12" r="0.75">
      <stop offset="0" stop-color="#d6d3d1" stop-opacity="0.28"/>
      <stop offset="0.55" stop-color="#a8a29e" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#a8a29e" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bg)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow)"/>
  <text x="72" y="92" font-family="Poppins" font-size="26" fill="#d6d3d1" letter-spacing="2">paulogoncalves.dev</text>
  <text x="1128" y="92" text-anchor="end" font-family="Poppins" font-size="24" fill="#a8a29e">${dateLabel}</text>
  <line x1="72" y1="132" x2="1128" y2="132" stroke="#44403c" stroke-width="1"/>
  ${titleLines}
  <text x="72" y="548" font-family="Poppins" font-size="24" fill="#a8a29e">${escapeXml(tagLabel)}</text>
</svg>`;
};

const renderOgImage = (svg: string, fontFiles: string[]): Buffer =>
  new Resvg(svg, {
    font: {
      defaultFontFamily: "Poppins",
      fontFiles,
      loadSystemFonts: false,
    },
    logLevel: "error",
  })
    .render()
    .asPng();

const writeFontSubset = async (source: string, target: string, text: string): Promise<string> => {
  const woff2 = fs.readFileSync(path.join(FONT_DIR, source));
  const ttf = await subsetFont(woff2, text, { targetFormat: "truetype" });

  fs.mkdirSync(FONT_CACHE_DIR, { recursive: true });
  fs.writeFileSync(target, ttf);

  return target;
};

export function ogImagesPlugin(): Plugin {
  return {
    name: "vite-plugin-og-images",
    async generateBundle() {
      const seen = new Set<string>();
      const images: Array<{ fileName: string; svg: string }> = [];

      for (const config of Object.values(routesConfig)) {
        const params = config.templateParameters;

        if (params.View !== "BlogPost" || !params.head.title) {
          continue;
        }

        const slug = params.url.split("/").filter(Boolean).pop();
        if (!slug) {
          continue;
        }

        const fileName = `assets/img/og/${params.lang}/${slug}.png`;
        if (seen.has(fileName)) {
          continue;
        }
        seen.add(fileName);

        images.push({
          fileName,
          svg: createOgSvg({
            title: params.head.title,
            date: params.date,
            tags: params.tags,
            lang: params.lang,
          }),
        });
      }

      if (images.length === 0) {
        return;
      }

      const text = `${FONT_TEXT}${images.map((image) => image.svg).join("")}`;
      const regularFont = await writeFontSubset(
        "Poppins-Regular.woff2",
        path.join(FONT_CACHE_DIR, "Poppins-Regular.ttf"),
        text,
      );
      const boldFont = await writeFontSubset(
        "Poppins-Bold.woff2",
        path.join(FONT_CACHE_DIR, "Poppins-Bold.ttf"),
        text,
      );

      for (const image of images) {
        this.emitFile({
          type: "asset",
          fileName: image.fileName,
          source: renderOgImage(image.svg, [regularFont, boldFont]),
        });
      }
    },
  };
}
