import type { RouteConfig } from "../routes/index.ts";

import { Language } from "../../modules/language/index.ts";
import { baseUrl } from "./constants.ts";
import { socialLinks } from "./socialLinks.ts";

export type StructuredData = {
  "@context": string;
  "@graph": Array<Record<string, unknown>>;
};

const cleanBaseUrl = baseUrl.replace(/\/+$/, "");
const siteUrl = `${cleanBaseUrl}/`;
const personId = `${siteUrl}#person`;
const websiteId = `${siteUrl}#website`;

const absoluteUrl = (path: string): string =>
  /^https?:\/\//i.test(path) ? path : `${cleanBaseUrl}${path.startsWith("/") ? path : `/${path}`}`;

const inLanguage = (lang: string): string => (lang === Language.pt ? `${Language.pt}-PT` : "en");

const person = {
  "@type": "Person",
  "@id": personId,
  name: "Paulo Gonçalves",
  jobTitle: "Principal AI Engineer",
  nationality: {
    "@type": "Country",
    name: "Portugal",
  },
  sameAs: socialLinks.map((link) => link.url),
  url: siteUrl,
};

const website = {
  "@type": "WebSite",
  "@id": websiteId,
  name: "Paulo Gonçalves - Principal AI Engineer",
  url: siteUrl,
  publisher: { "@id": personId },
};

/* The default graph is used by pages without route metadata and as the
   fallback for client navigation. Route bodies add page-specific nodes. */
export const structuredData: StructuredData = {
  "@context": "https://schema.org",
  "@graph": [person, website],
};

export interface StructuredDataInput {
  view: string;
  url: string;
  lang: string;
  title: string;
  description: string;
  date?: string;
  tags?: string[];
  image?: string;
}

const breadcrumb = (lang: string, title: string, url: string): Record<string, unknown> => {
  const homeName = lang === Language.pt ? "Início" : "Home";
  const homeUrl = lang === Language.pt ? `${cleanBaseUrl}/${Language.pt}/` : siteUrl;
  const blogUrl = `${cleanBaseUrl}${lang === Language.pt ? `/${Language.pt}` : ""}/blog/`;

  return {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: homeName,
        item: homeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: blogUrl,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: url,
      },
    ],
  };
};

export const buildStructuredData = ({
  view,
  url: route,
  lang,
  title,
  description,
  date,
  tags,
  image,
}: StructuredDataInput): StructuredData => {
  const url = absoluteUrl(route);
  const graph: Array<Record<string, unknown>> = [person, website];

  if (view === "BlogPost") {
    graph.push(
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: title,
        description,
        datePublished: date,
        dateModified: date,
        author: { "@id": personId },
        publisher: { "@id": personId },
        image: image ? absoluteUrl(image) : undefined,
        keywords: tags?.join(", "),
        inLanguage: inLanguage(lang),
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        isPartOf: { "@id": websiteId },
        url,
      },
      breadcrumb(lang, title, url),
    );
  } else if (view === "Blog") {
    graph.push({
      "@type": "Blog",
      "@id": `${url}#blog`,
      name: title,
      description,
      url,
      inLanguage: inLanguage(lang),
      publisher: { "@id": personId },
      isPartOf: { "@id": websiteId },
    });
  } else if (view === "About") {
    graph.push({
      "@type": "ProfilePage",
      "@id": `${url}#profile`,
      name: title,
      description,
      url,
      inLanguage: inLanguage(lang),
      mainEntity: { "@id": personId },
      isPartOf: { "@id": websiteId },
    });
  } else if (view === "Contact") {
    graph.push({
      "@type": "ContactPage",
      "@id": `${url}#contact`,
      name: title,
      description,
      url,
      inLanguage: inLanguage(lang),
      about: { "@id": personId },
      isPartOf: { "@id": websiteId },
    });
  } else {
    graph.push({
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: title,
      description,
      url,
      inLanguage: inLanguage(lang),
      isPartOf: { "@id": websiteId },
      ...(view === "Home" ? { about: { "@id": personId } } : {}),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
};

export const getRouteStructuredData = (route: RouteConfig): StructuredData => {
  const params = route.templateParameters;
  const description =
    params.head.metas.find((meta) => meta.attributes?.name === "description")?.attributes
      ?.content ?? "";
  const image =
    params.head.metas.find(
      (meta) =>
        meta.attributes?.property === "og:image" || meta.attributes?.name === "twitter:image",
    )?.attributes?.content ?? undefined;

  return buildStructuredData({
    view: params.View,
    url: params.url,
    lang: params.lang,
    title: params.head.title,
    description,
    date: params.date,
    tags: params.tags,
    image,
  });
};
