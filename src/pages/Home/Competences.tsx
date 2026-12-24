import type { FunctionalComponent } from "preact";

import { useId } from "preact/hooks";

import { ScrollReveal } from "@/components/ScrollReveal";
import { useTranslate } from "@/modules/i18n";
import { classNames } from "@/utils/classNames";

import {
  AccessibilityGlyph,
  AiGlyph,
  ArchitectureGlyph,
  DevopsGlyph,
  EcommerceGlyph,
  FullstackGlyph,
  HistoryGlyph,
  LeadershipGlyph,
  ObservabilityGlyph,
  PerformanceGlyph,
  PlatformGlyph,
  ReactGlyph,
  TestingGlyph,
} from "./CompetenceGlyphs";
import { SectionHeading } from "./SectionHeading";

interface CompetenceGroup {
  titleKey: string;
  glyph: FunctionalComponent;
  items: string[];
}

const groups: CompetenceGroup[] = [
  {
    titleKey: "home_page_competences_ai",
    glyph: AiGlyph,
    items: [
      "Copilot / Claude / Gemini",
      "AI-Assisted Development",
      "AI Code Review & Testing",
      "Prompt Engineering",
      "LLM Integration",
    ],
  },
  {
    titleKey: "home_page_competences_frontend_architecture",
    glyph: ArchitectureGlyph,
    items: [
      "System Design",
      "Micro-Frontends",
      "Module Federation",
      "SPA / SSR / CSR / SSG",
      "State Management",
      "Code Splitting",
    ],
  },
  {
    titleKey: "home_page_competences_react_ecosystem",
    glyph: ReactGlyph,
    items: [
      "React 19 / Next.js 15",
      "Preact",
      "TypeScript / ES6+",
      "TailwindCSS / shadcn-ui",
      "SCSS / CSS-in-JS",
      "TanStack / Zustand",
      "React Hook Form / Zod",
      "Recharts",
    ],
  },
  {
    titleKey: "home_page_competences_platform_engineering",
    glyph: PlatformGlyph,
    items: [
      "Vite / Webpack / Rollup",
      "npm / pnpm / yarn",
      "Turborepo / Monorepo",
      "PWA / Offline-First",
      "Design Systems",
    ],
  },
  {
    titleKey: "home_page_competences_design_accessibility",
    glyph: AccessibilityGlyph,
    items: ["A11y / Semantic HTML / SEO", "Radix UI", "Storybook", "SVG Sprites"],
  },
  {
    titleKey: "home_page_competences_performance",
    glyph: PerformanceGlyph,
    items: ["Web Vitals / Lighthouse", "Bundle Optimization", "Lazy Loading", "Tree Shaking"],
  },
  {
    titleKey: "home_page_competences_fullstack",
    glyph: FullstackGlyph,
    items: ["Node.js", "Express.js", "Prisma", "PostgreSQL", "REST APIs", "Server-Side Rendering"],
  },
  {
    titleKey: "home_page_competences_testing",
    glyph: TestingGlyph,
    items: [
      "Playwright / Vitest / Jest",
      "Testing Library",
      "Axe / Accessibility Audits",
      "BrowserStack",
      "Visual Regression",
      "Test Automation",
    ],
  },
  {
    titleKey: "home_page_competences_devops",
    glyph: DevopsGlyph,
    items: [
      "Docker / CI/CD",
      "GitHub Actions / Jenkins",
      "ESLint / Prettier / oxlint",
      "Husky / lint-staged",
      "Renovate / Dependabot",
      "Linux / VSCode / JetBrains",
    ],
  },
  {
    titleKey: "home_page_competences_observability",
    glyph: ObservabilityGlyph,
    items: [
      "Sentry / Grafana",
      "New Relic",
      "OpenSearch",
      "Error Tracking",
      "Monitoring",
      "Alerting",
    ],
  },
  {
    titleKey: "home_page_competences_ecommerce",
    glyph: EcommerceGlyph,
    items: [
      "GA4 / GTM / Analytics",
      "AdManager / Google Ads",
      "MoEngage / Sprinklr",
      "Mirakl Ads",
      "Marketplace Platforms",
    ],
  },
  {
    titleKey: "home_page_competences_leadership",
    glyph: LeadershipGlyph,
    items: [
      "Technical Direction",
      "Mentoring",
      "Cross-team Collaboration",
      "Agile / Scrum",
      "Architecture Decisions",
      "Incident Response",
    ],
  },
];

const earlierStack = [
  "PHP / MySQL",
  "jQuery",
  "Ext JS",
  "AngularJS",
  "Solr",
  "RabbitMQ",
  "ActionScript / Flash",
];

/* Four cards fill two rows on tablets and keep the section scannable on phones. */
const visibleGroupCount = 4;

export const Competences: FunctionalComponent = () => {
  const { t } = useTranslate();
  const toggleId = useId();

  return (
    <section class="home-section border-t hairline py-12 content-auto sm:py-20">
      <div class="section-shell">
        <SectionHeading
          title={t("home_page_competences_title")}
          summary={t("home_page_competences_summary")}
        />

        <div class="group/competences">
          <div class="mt-6 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {groups.map((group, index) => {
              const Glyph = group.glyph;

              return (
                <ScrollReveal
                  key={group.titleKey}
                  direction="up"
                  class={classNames(
                    "h-full",
                    index >= visibleGroupCount &&
                      "hidden group-has-checked/competences:flex lg:flex",
                  )}
                >
                  <div class="flex h-full flex-col surface-card p-4 text-left sm:p-5">
                    <div class="flex items-center gap-2.5 sm:min-h-10">
                      <Glyph />
                      <h3 class="text-sm leading-snug font-semibold tracking-wide">
                        {t(group.titleKey)}
                      </h3>
                    </div>
                    <ul class="mt-3 flex flex-wrap items-start gap-1.5 sm:mt-4">
                      {group.items.map((skill) => (
                        <li key={skill} class="chip">
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          <div class="mt-5 flex justify-center sm:mt-6 lg:hidden">
            <input id={toggleId} type="checkbox" class="peer sr-only" />
            <label
              for={toggleId}
              class="interactive cursor-pointer interactive-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-zinc-400"
            >
              <span class="group-has-checked/competences:hidden">
                {t("home_page_competences_show_all", { count: String(groups.length) })}
              </span>
              <span class="hidden group-has-checked/competences:inline">
                {t("home_page_competences_show_less")}
              </span>
            </label>
          </div>

          <ScrollReveal direction="up" class="mt-3 sm:mt-4">
            <div class="flex flex-col gap-3 surface-card p-4 text-left sm:flex-row sm:items-start sm:gap-8 sm:p-5">
              <div class="flex items-center gap-2.5 sm:w-56 sm:shrink-0">
                <HistoryGlyph />
                <h3 class="text-sm leading-snug font-semibold tracking-wide">
                  {t("home_page_competences_earlier")}
                </h3>
              </div>
              <ul class="flex flex-wrap items-start gap-1.5">
                {earlierStack.map((skill) => (
                  <li key={skill} class="chip">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
