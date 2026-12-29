import { Language } from "../../modules/language/index.ts";
import { baseUrl, blogPostsPerPage } from "../global/constants.ts";

export interface RouteConfig {
  filename: string;
  templateParameters: {
    lang: string;
    url: string;
    View: string;
    head: {
      title: string;
      links: { path: string; attributes: Record<string, string> }[];
      metas: { attributes: Record<string, string> }[];
    };
    date?: string;
    readingTime?: number;
    tags?: string[];
  };
  tests?: {
    name: string;
  };
}

type LangContent = {
  title: string;
  description: string;
};

type PageContent = Record<Language, LangContent>;

const LANG_CFG = {
  [Language.en]: { prefix: "", dir: "", base: baseUrl },
  [Language.pt]: {
    prefix: `/${Language.pt}`,
    dir: `${Language.pt}/`,
    base: `${baseUrl}${Language.pt}/`,
  },
} as const;

const createRoute = (
  path: string,
  lang: keyof typeof LANG_CFG,
  params: {
    View: string;
    content: LangContent;
    date?: string;
    readingTime?: number;
    tags?: string[];
    tests?: { name: string };
    og?: boolean;
    noindex?: boolean;
  },
): RouteConfig => {
  const cfg = LANG_CFG[lang];
  const cleanPath = path.replace(/^\/|\/$/g, "");
  const slashPath = cleanPath ? `${cleanPath}/` : cleanPath;
  const url = `${cfg.prefix}${path}`;

  const metas: { attributes: Record<string, string> }[] = [
    {
      attributes: {
        "data-route-meta": "true",
        name: "description",
        content: params.content.description,
      },
    },
    {
      attributes: {
        "data-route-meta": "true",
        property: "og:locale",
        content: lang === Language.pt ? `${Language.pt}_PT` : `${Language.en}_US`,
      },
    },
    {
      attributes: {
        "data-route-meta": "true",
        property: "og:title",
        content: params.content.title,
      },
    },
    {
      attributes: {
        "data-route-meta": "true",
        property: "og:description",
        content: params.content.description,
      },
    },
    {
      attributes: {
        "data-route-meta": "true",
        property: "og:url",
        content: `${cfg.base}${slashPath}`,
      },
    },
    {
      attributes: {
        "data-route-meta": "true",
        property: "og:type",
        content: params.og ? "article" : "website",
      },
    },
  ];

  if (params.noindex) {
    metas.push({
      attributes: {
        "data-route-meta": "true",
        name: "robots",
        content: "noindex, nofollow",
      },
    });
  }

  if (params.og) {
    const slug = cleanPath.split("/").pop() ?? "";
    const image = `${baseUrl.replace(/\/+$/, "")}/assets/img/og/${lang}/${slug}.png`;

    metas.push(
      {
        attributes: {
          "data-route-meta": "true",
          property: "og:image",
          content: image,
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          property: "og:image:width",
          content: "1200",
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          property: "og:image:height",
          content: "630",
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          property: "og:image:type",
          content: "image/png",
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          property: "og:image:alt",
          content: params.content.title,
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          name: "twitter:image",
          content: image,
        },
      },
      {
        attributes: {
          "data-route-meta": "true",
          name: "twitter:image:alt",
          content: params.content.title,
        },
      },
    );

    if (params.date) {
      metas.push({
        attributes: {
          "data-route-meta": "true",
          property: "article:published_time",
          content: params.date,
        },
      });
    }
  }

  const links: { path: string; attributes: Record<string, string> }[] = [
    {
      path: "",
      attributes: {
        "data-route-link": "true",
        href: `${cfg.base}${slashPath}`,
        rel: "canonical",
      },
    },
    {
      path: "",
      attributes: {
        "data-route-link": "true",
        rel: "alternate",
        hreflang: Language.en,
        href: `${baseUrl}${slashPath}`,
      },
    },
    {
      path: "",
      attributes: {
        "data-route-link": "true",
        rel: "alternate",
        hreflang: Language.pt,
        href: `${baseUrl}${Language.pt}/${slashPath}`,
      },
    },
    {
      path: "",
      attributes: {
        "data-route-link": "true",
        rel: "alternate",
        hreflang: "x-default",
        href: `${baseUrl}${slashPath}`,
      },
    },
  ];

  return {
    filename: `${cfg.dir}${cleanPath ? `${cleanPath}/` : ""}index.html`,
    templateParameters: {
      lang,
      url,
      View: params.View,
      head: {
        title: params.content.title,
        links,
        metas,
      },
      ...(params.date && { date: params.date }),
      ...(params.readingTime && { readingTime: params.readingTime }),
      ...(params.tags && { tags: params.tags }),
    },
    ...(params.tests && { tests: params.tests }),
  };
};

// ---- Static pages ----

interface PageDef {
  View: string;
  content: PageContent;
  menuKey?: string;
  tests?: string;
  noindex?: boolean;
}

const pages: Record<string, PageDef> = {
  "/": {
    View: "Home",
    menuKey: "sidedrawer_menu_link_home",
    tests: "Home",
    content: {
      [Language.en]: {
        title: "Paulo Gonçalves - Principal AI Engineer from Portugal",
        description:
          "Principal AI Engineer in Porto building fast, accessible web products with AI-assisted workflows, Preact, and TypeScript.",
      },
      [Language.pt]: {
        title: "Paulo Gonçalves - Principal AI Engineer de Portugal",
        description:
          "Principal AI Engineer no Porto a construir produtos web rápidos e acessíveis com fluxos assistidos por IA, Preact e TypeScript.",
      },
    },
  },
  "/about/": {
    View: "About",
    menuKey: "sidedrawer_menu_link_about",
    tests: "About",
    content: {
      [Language.en]: {
        title: "About - Paulo Gonçalves",
        description:
          "About Paulo Gonçalves: a Principal AI Engineer building fast, accessible web products from Porto.",
      },
      [Language.pt]: {
        title: "Sobre - Paulo Gonçalves",
        description:
          "Sobre Paulo Gonçalves: Principal AI Engineer a construir produtos web rápidos e acessíveis a partir do Porto.",
      },
    },
  },
  "/404/": {
    View: "NotFound",
    tests: "404",
    noindex: true,
    content: {
      [Language.en]: {
        title: "404 - Paulo Gonçalves",
        description:
          "The page you are looking for does not exist. Head back to the homepage or browse the blog.",
      },
      [Language.pt]: {
        title: "404 - Paulo Gonçalves",
        description: "A página que procura não existe. Volte à página inicial ou explore o blog.",
      },
    },
  },
  "/blog/": {
    View: "Blog",
    menuKey: "sidedrawer_menu_link_blog",
    tests: "Blog",
    content: {
      [Language.en]: {
        title: "Blog - Paulo Gonçalves",
        description:
          "Notes on architecture, performance, accessibility, and the craft of building for the web.",
      },
      [Language.pt]: {
        title: "Blog - Paulo Gonçalves",
        description:
          "Notas sobre arquitetura, desempenho, acessibilidade e o ofício de construir para a web.",
      },
    },
  },
  "/contact/": {
    View: "Contact",
    menuKey: "sidedrawer_menu_link_contact",
    tests: "Contact",
    content: {
      [Language.en]: {
        title: "Contact - Paulo Gonçalves",
        description:
          "Get in touch with Paulo Gonçalves about AI engineering, front-end architecture, accessibility, performance, or collaboration.",
      },
      [Language.pt]: {
        title: "Contacto - Paulo Gonçalves",
        description:
          "Entre em contacto com Paulo Gonçalves sobre engenharia de IA, arquitetura front-end, acessibilidade, desempenho ou colaboração.",
      },
    },
  },
  "/privacy/": {
    View: "Privacy",
    tests: "Privacy",
    content: {
      [Language.en]: {
        title: "Privacy - Paulo Gonçalves",
        description:
          "How this site handles personal data, analytics, cookies, and contact messages.",
      },
      [Language.pt]: {
        title: "Privacidade - Paulo Gonçalves",
        description:
          "Como este site trata dados pessoais, analytics, cookies e mensagens de contacto.",
      },
    },
  },
  "/accessibility/": {
    View: "Accessibility",
    tests: "Accessibility",
    content: {
      [Language.en]: {
        title: "Accessibility - Paulo Gonçalves",
        description:
          "How this site is built and tested for accessibility, and how to report a barrier.",
      },
      [Language.pt]: {
        title: "Acessibilidade - Paulo Gonçalves",
        description:
          "Como este site é construído e testado para acessibilidade, e como reportar uma barreira.",
      },
    },
  },
  "/offline/": {
    View: "Offline",
    tests: "Offline",
    noindex: true,
    content: {
      [Language.en]: {
        title: "Offline - Paulo Gonçalves",
        description: "You are offline. This page is cached so you can keep browsing the site.",
      },
      [Language.pt]: {
        title: "Offline - Paulo Gonçalves",
        description:
          "Está offline. Esta página está em cache para que possa continuar a navegar no site.",
      },
    },
  },
};

// ---- Menu ----

const menuItems: Record<string, { labelKey: string }> = {};
for (const [path, def] of Object.entries(pages)) {
  if (def.menuKey) {
    menuItems[path] = { labelKey: def.menuKey };
  }
}

// ---- Blog posts ----

const comparePostsByDate = (a: { date: string }, b: { date: string }): number =>
  b.date.localeCompare(a.date);

interface BlogPostDef {
  slug: string;
  date: string;
  readingTime: number;
  tags: string[];
  content: PageContent;
}

const unsortedBlogPosts: BlogPostDef[] = [
  {
    slug: "hardening-pass-runtime-and-last-row",
    date: "2026-12-29",
    readingTime: 10,
    tags: ["frontend", "architecture", "performance"],
    content: {
      [Language.en]: {
        title: "The Hardening Pass: Runtime and the Last Row",
        description:
          "How a hardening pass gated analytics behind consent, hardened storage, chunks, and the service worker, and gave Contact and the footer room to breathe",
      },
      [Language.pt]: {
        title: "A passagem de robustez: runtime e a última linha",
        description:
          "Como uma passagem de robustez condicionou os analytics ao consentimento, protegeu armazenamento, chunks e service worker, e deu espaço ao contacto e ao footer",
      },
    },
  },
  {
    slug: "mobile-pass-and-new-title",
    date: "2026-12-20",
    readingTime: 10,
    tags: ["frontend", "design", "architecture"],
    content: {
      [Language.en]: {
        title: "The Mobile Pass and a New Title",
        description:
          "A final mobile polish, a shared illustration language, a cleaner dependency tree, and a new title: Principal AI Engineer",
      },
      [Language.pt]: {
        title: "A passagem mobile e um novo título",
        description:
          "Um polimento mobile final, uma linguagem de ilustração partilhada, uma árvore de dependências mais limpa e um novo título: Principal AI Engineer",
      },
    },
  },
  {
    slug: "audit-pass-static-site",
    date: "2026-12-13",
    readingTime: 11,
    tags: ["frontend", "architecture", "performance"],
    content: {
      [Language.en]: {
        title: "The Audit Pass a Static Site Needs",
        description:
          "A second pass over the header, routing, SEO, images, PWA, and build checks that turns a working static site into a dependable one",
      },
      [Language.pt]: {
        title: "A auditoria que um site estático precisa",
        description:
          "Uma segunda passagem pelo header, rotas, SEO, imagens, PWA e verificações de build que transforma um site estático funcional num site fiável",
      },
    },
  },
  {
    slug: "one-visual-language",
    date: "2026-11-22",
    readingTime: 15,
    tags: ["frontend", "design", "architecture"],
    content: {
      [Language.en]: {
        title: "One Visual Language for the Whole Site",
        description:
          "A whole-site design pass across the homepage, contact page, blog, and footer, plus the shared helpers and utilities that keep the layout rules from drifting",
      },
      [Language.pt]: {
        title: "Uma linguagem visual para todo o site",
        description:
          "Uma passagem de design pelo site inteiro, homepage, contacto, blog e footer, e os helpers e utilities partilhados que impedem as regras de layout de divergirem",
      },
    },
  },
  {
    slug: "deepseek-v4-1-flash-design-pass",
    date: "2026-10-20",
    readingTime: 8,
    tags: ["ai", "frontend", "performance"],
    content: {
      [Language.en]: {
        title: "A Design Pass with DeepSeek V4.1 Flash",
        description:
          "A design and performance pass with the free DeepSeek V4.1 Flash model: glass surfaces, consent-aware analytics, and a faster first paint",
      },
      [Language.pt]: {
        title: "Uma passagem de design com DeepSeek V4.1 Flash",
        description:
          "Uma passagem de design e performance com o modelo gratuito DeepSeek V4.1 Flash: superfícies de vidro, analytics com consentimento e um primeiro render mais rápido",
      },
    },
  },
  {
    slug: "mdx-preact-blog",
    date: "2026-04-04",
    readingTime: 3,
    tags: ["frontend", "architecture"],
    content: {
      [Language.en]: {
        title: "Building My Blog with Preact and MDX",
        description:
          "How this blog combines Markdown with Preact components using MDX, keeping writing and interactivity in one file",
      },
      [Language.pt]: {
        title: "A construir o meu blog com Preact e MDX",
        description:
          "Como este blog combina Markdown com componentes Preact usando MDX, mantendo a escrita e a interatividade num só ficheiro",
      },
    },
  },
  {
    slug: "website-tech-stack",
    date: "2026-05-05",
    readingTime: 5,
    tags: ["frontend", "architecture", "performance", "typescript"],
    content: {
      [Language.en]: {
        title: "My Website Tech Stack",
        description:
          "The tools behind this site, why Preact, Vite, TypeScript, and Tailwind made the cut, and which layers were deliberately left out",
      },
      [Language.pt]: {
        title: "Stack de tecnologias do meu website",
        description:
          "As ferramentas por trás deste site, porque é que Preact, Vite, TypeScript e Tailwind entraram, e quais as camadas que ficaram de fora de propósito",
      },
    },
  },
  {
    slug: "code-splitting-journey",
    date: "2026-05-30",
    readingTime: 5,
    tags: ["frontend", "performance", "architecture"],
    content: {
      [Language.en]: {
        title: "Static-First Code Splitting",
        description:
          "A static-first approach to code splitting that reduced the initial bundle from 109 kB to 19 kB without layout shifts or hydration issues",
      },
      [Language.pt]: {
        title: "Code splitting static-first",
        description:
          "Uma abordagem static-first ao code splitting que reduziu o bundle inicial de 109 kB para 19 kB sem layout shifts nem problemas de hidratação",
      },
    },
  },
  {
    slug: "migration-vite",
    date: "2026-05-18",
    readingTime: 6,
    tags: ["performance", "architecture", "productivity"],
    content: {
      [Language.en]: {
        title: "Migrating from Webpack to Vite",
        description:
          "How migrating from Webpack, Jest, ESLint and Prettier to Vite, Vitest, Oxlint, and Oxfmt improved performance by 10x",
      },
      [Language.pt]: {
        title: "Migração de Webpack para Vite",
        description:
          "Como a migração de Webpack, Jest, ESLint e Prettier para Vite, Vitest, Oxlint e Oxfmt melhorou o desempenho em 10x",
      },
    },
  },
  {
    slug: "building-with-a-free-ai-model",
    date: "2026-06-16",
    readingTime: 5,
    tags: ["ai", "architecture", "productivity"],
    content: {
      [Language.en]: {
        title: "Building This Site with a Free AI Model",
        description:
          "Building a real website with a free AI model: what helped, what did not, and why a capable free model can be enough",
      },
      [Language.pt]: {
        title: "Construir Este Site com um Modelo de IA Gratuito",
        description:
          "Construir um site real com um modelo de IA gratuito: o que ajudou, o que não resultou e porque é que um modelo gratuito capaz pode bastar",
      },
    },
  },
  {
    slug: "static-blog-trust-and-discovery",
    date: "2026-12-06",
    readingTime: 12,
    tags: ["frontend", "architecture", "performance"],
    content: {
      [Language.en]: {
        title: "Trust and Discovery on a Static Blog",
        description:
          "How About, Privacy, Accessibility, RSS, search, and related posts make a pre-rendered Preact blog easier to trust and explore, without a backend",
      },
      [Language.pt]: {
        title: "Confiança e descoberta num blog estático",
        description:
          "Como Sobre, Privacidade, Acessibilidade, RSS, pesquisa e artigos relacionados tornam um blog Preact pré-renderizado mais fácil de confiar e explorar, sem backend",
      },
    },
  },
];

const blogPosts = unsortedBlogPosts.sort(comparePostsByDate);

export interface BlogPostSummary {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: number;
  tags: string[];
}

export const getBlogPostSummaries = (lang: Language): BlogPostSummary[] =>
  blogPosts.map((post) => ({
    slug: post.slug,
    title: post.content[lang].title,
    description: post.content[lang].description,
    date: post.date,
    readingTime: post.readingTime,
    tags: post.tags,
  }));

// ---- Build routes ----

const routes: Record<string, RouteConfig> = {};

for (const [path, def] of Object.entries(pages)) {
  const tests = def.tests ? { name: def.tests } : undefined;

  for (const lang of [Language.en] as const) {
    routes[`${LANG_CFG[lang].prefix}${path}`] = createRoute(path, lang, {
      View: def.View,
      content: def.content[Language.en],
      tests,
      noindex: def.noindex,
    });
  }

  routes[`/${Language.pt}${path}`] = createRoute(path, Language.pt, {
    View: def.View,
    content: def.content[Language.pt],
    tests,
    noindex: def.noindex,
  });
}

for (const post of blogPosts) {
  for (const lang of [Language.en, Language.pt] as const) {
    const blogPath = `/blog/${post.slug}/`;
    routes[`${LANG_CFG[lang].prefix}${blogPath}`] = createRoute(blogPath, lang, {
      View: "BlogPost",
      content: post.content[lang],
      date: post.date,
      readingTime: post.readingTime,
      tags: post.tags,
      og: true,
      tests: { name: `BlogPost-${post.slug}` },
    });
  }
}

// ---- Pagination pages ----

const blogPageDef = pages["/blog/"];

for (const lang of [Language.en, Language.pt] as const) {
  const totalPages = Math.max(1, Math.ceil(blogPosts.length / blogPostsPerPage));
  for (let page = 2; page <= totalPages; page++) {
    const pagePath = `/blog/page/${page}/`;
    const pageLabel = lang === Language.pt ? `Página ${page}` : `Page ${page}`;
    const content = blogPageDef.content[lang];
    routes[`${LANG_CFG[lang].prefix}${pagePath}`] = createRoute(pagePath, lang, {
      View: blogPageDef.View,
      content: {
        title: `${content.title} - ${pageLabel}`,
        description: `${content.description} - ${pageLabel}`,
      },
    });
  }
}

export const getRouteView = (url = "/"): string | undefined => {
  const [rawPath] = url.split(/[?#]/);
  const path = rawPath.replace(/index\.html$/, "");
  const route = !path || path === "/" ? "/" : path.endsWith("/") ? path : `${path}/`;

  return routes[route]?.templateParameters.View;
};

export { menuItems };
export default routes;
