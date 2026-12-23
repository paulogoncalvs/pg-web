import type { FunctionalComponent } from "preact";

import arrowBackIcon from "@/assets/icons/arrow_back.svg";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SocialLinks } from "@/components/SocialLinks";
import { useTranslate } from "@/modules/i18n";

import { AboutIllustration } from "./AboutIllustration";
import {
  AiFocusIllustration,
  ArchitectureFocusIllustration,
  DesignFocusIllustration,
  PerformanceFocusIllustration,
} from "./FocusIllustrations";
import {
  ConstraintPrincipleMark,
  DocumentedPrincipleMark,
  MeasurePrincipleMark,
  PredictablePrincipleMark,
} from "./PrincipleMarks";

const AboutPage: FunctionalComponent = () => {
  const { t } = useTranslate();

  const focusItems = [
    {
      title: t("about_page_focus_architecture_title"),
      body: t("about_page_focus_architecture_body"),
      illustration: ArchitectureFocusIllustration,
    },
    {
      title: t("about_page_focus_design_title"),
      body: t("about_page_focus_design_body"),
      illustration: DesignFocusIllustration,
    },
    {
      title: t("about_page_focus_performance_title"),
      body: t("about_page_focus_performance_body"),
      illustration: PerformanceFocusIllustration,
    },
    {
      title: t("about_page_focus_ai_title"),
      body: t("about_page_focus_ai_body"),
      illustration: AiFocusIllustration,
    },
  ];

  const principles = [
    {
      title: t("about_page_principle_1_title"),
      body: t("about_page_principle_1_body"),
      mark: ConstraintPrincipleMark,
    },
    {
      title: t("about_page_principle_2_title"),
      body: t("about_page_principle_2_body"),
      mark: PredictablePrincipleMark,
    },
    {
      title: t("about_page_principle_3_title"),
      body: t("about_page_principle_3_body"),
      mark: MeasurePrincipleMark,
    },
    {
      title: t("about_page_principle_4_title"),
      body: t("about_page_principle_4_body"),
      mark: DocumentedPrincipleMark,
    },
  ];

  return (
    <article class="page-shell">
      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
        <div class="max-w-3xl min-w-0">
          <PageHeading title={t("about_page_title")} subtitle={t("about_page_subtitle")} />

          <ScrollReveal as="p" class="mt-6 body-copy">
            {t("about_page_intro_1")}
          </ScrollReveal>
          <ScrollReveal as="p" class="mt-3 body-copy">
            {t("about_page_intro_2")}
          </ScrollReveal>
        </div>
        <ScrollReveal direction="down" class="hidden md:block">
          <AboutIllustration />
        </ScrollReveal>
      </div>

      <ScrollReveal as="section" class="mt-12 border-t hairline pt-10 lg:mt-16 lg:pt-12">
        <h2 class="text-2xl tracking-tight sm:text-3xl">{t("about_page_focus_title")}</h2>
        <p class="mt-3 max-w-2xl body-copy">{t("about_page_focus_summary")}</p>

        <ul class="mt-8 grid gap-4 sm:grid-cols-2">
          {focusItems.map((item) => {
            const FocusIllustration = item.illustration;

            return (
              <li key={item.title} class="flex flex-col surface-card p-6">
                <div class="mb-5">
                  <FocusIllustration />
                </div>
                <h3 class="text-lg tracking-tight">{item.title}</h3>
                <p class="mt-2 body-copy">{item.body}</p>
              </li>
            );
          })}
        </ul>
      </ScrollReveal>

      <ScrollReveal as="section" class="mt-12 border-t hairline pt-10 lg:mt-16 lg:pt-12">
        <h2 class="text-2xl tracking-tight sm:text-3xl">{t("about_page_principles_title")}</h2>
        <p class="mt-3 max-w-2xl body-copy">{t("about_page_principles_summary")}</p>

        <ol class="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {principles.map((item, index) => {
            const Mark = item.mark;

            return (
              <li key={item.title}>
                <div class="flex items-center gap-3">
                  <Mark />
                  <span class="eyebrow">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <h3 class="mt-4 text-lg tracking-tight">{item.title}</h3>
                <p class="mt-2 body-copy">{item.body}</p>
              </li>
            );
          })}
        </ol>
      </ScrollReveal>

      <ScrollReveal
        as="section"
        direction="up"
        class="mt-12 border-t hairline pt-10 lg:mt-16 lg:pt-12"
      >
        <div class="max-w-2xl">
          <h2 class="text-2xl tracking-tight sm:text-3xl">{t("about_page_writing_title")}</h2>
          <p class="mt-3 body-copy">{t("about_page_writing_body")}</p>
          <Link useRouter href="/blog/" class="interactive mt-5 gap-1.5 interactive-sm">
            {t("about_page_writing_link")}
            <Icon src={arrowBackIcon} class="size-3 rotate-180" aria-hidden />
          </Link>
        </div>
      </ScrollReveal>

      <ScrollReveal
        as="section"
        class="mt-12 surface-panel p-8 sm:p-10 lg:mt-16 lg:flex lg:items-center lg:justify-between lg:gap-10"
      >
        <div class="max-w-xl">
          <h2 class="text-2xl tracking-tight sm:text-3xl">{t("about_page_cta_title")}</h2>
          <p class="mt-3 body-copy">{t("about_page_cta_body")}</p>
        </div>
        <div class="mt-6 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
          <Link useRouter href="/contact/" class="button-primary">
            {t("home_page_cta_contact")}
          </Link>
          <Link useRouter href="/blog/" class="button-secondary">
            {t("about_page_writing_link")}
          </Link>
        </div>
      </ScrollReveal>

      <ScrollReveal as="div" class="mt-10 -ml-3 flex items-center gap-1">
        <SocialLinks />
      </ScrollReveal>
    </article>
  );
};

export default AboutPage;
