import { Language } from "../../modules/language/index.ts";

export interface Pwa {
  name: string;
  shortName: string;
  description: string;
  backgroundColor: string;
  themeColor: string;
  lang: string;
  icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
}

export const pwa: Pwa = {
  name: "Paulo Gonçalves - Principal AI Engineer",
  shortName: "PauloGoncalves",
  description:
    "The personal website of Paulo Gonçalves, a Principal AI Engineer building fast, accessible web products.",
  backgroundColor: "#ffffff",
  themeColor: "#ffffff",
  lang: Language.en,
  icons: [
    { src: "/assets/manifest/pwa-192x192.png", sizes: "192x192", type: "image/png" },
    { src: "/assets/manifest/pwa-512x512.png", sizes: "512x512", type: "image/png" },
    {
      src: "/assets/manifest/pwa-512x512.png",
      sizes: "512x512",
      type: "image/png",
      purpose: "any maskable",
    },
  ],
};
