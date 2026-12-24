import type { FunctionalComponent } from "preact";

import { ScrollReveal } from "@/components/ScrollReveal";
import { useTranslate } from "@/modules/i18n";

import { HomeCtaLinks } from "./HomeCtaLinks";

export const MoreInfo: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <section class="home-section border-t hairline py-12 sm:py-20">
      <ScrollReveal class="section-shell flex flex-col gap-6 surface-panel p-6 text-left sm:gap-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between dark:from-zinc-800/85 dark:via-zinc-800/65 dark:to-zinc-700/45 dark:ring-1 dark:ring-white/10">
        <div class="max-w-xl">
          <h2 class="text-2xl sm:text-3xl">{t("home_page_cta_title")}</h2>
          <p class="mt-4 body-copy">{t("home_page_description_2")}</p>
        </div>
        <div class="flex flex-wrap gap-3 lg:shrink-0">
          <HomeCtaLinks location="Home CTA" />
        </div>
      </ScrollReveal>
    </section>
  );
};
