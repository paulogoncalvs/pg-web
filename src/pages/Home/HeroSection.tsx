import type { CSSProperties, FunctionalComponent } from "preact";

import meImgSmall from "@/assets/img/paulo-goncalves-240.jpeg";
import meImg from "@/assets/img/paulo-goncalves-400.jpeg";
import { Image } from "@/components/Image";
import { Markup } from "@/components/Markup";
import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useTranslate } from "@/modules/i18n";

import { HomeCtaLinks } from "./HomeCtaLinks";

const portraitTiming = (duration: string, delay: string) =>
  ({ "--portrait-duration": duration, "--portrait-delay": delay }) as CSSProperties;

export const HeroSection: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <section class="section-shell grid gap-6 pt-8 pb-10 sm:gap-8 sm:pt-12 sm:pb-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8 lg:pt-20 lg:pb-20">
      <div class="min-w-0 text-left lg:col-start-1 lg:row-start-1">
        <ScrollReveal as="p" class="mb-3 eyebrow sm:mb-4" forceVisible>
          {t("home_page_hero_eyebrow")}
        </ScrollReveal>
        <PageHeading
          title={t("home_page_hero_title")}
          subtitle={t("home_page_hero_subtitle")}
          titleClass="text-4xl sm:text-5xl lg:text-6xl"
        />
      </div>

      <ScrollReveal
        direction="down"
        class="mx-auto lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center"
      >
        <div class="relative grid size-52 place-items-center sm:size-80">
          <span
            aria-hidden="true"
            class="pointer-events-none absolute size-60 animate-portrait-glow rounded-full blur-2xl portrait-glow sm:size-96"
            style={portraitTiming("8s", "-2s")}
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute size-52 animate-portrait-breathe rounded-full border border-stone-400/40 sm:size-80 dark:border-white/15"
            style={portraitTiming("9s", "-3s")}
          />
          <span
            aria-hidden="true"
            class="pointer-events-none absolute size-44 animate-portrait-breathe rounded-full border border-stone-400/30 sm:size-72 dark:border-white/10"
            style={portraitTiming("11s", "-6s")}
          />
          <div
            class="relative z-10 size-40 animate-portrait-in rounded-full p-[4px] portrait-ring sm:size-60 sm:p-[6px]"
            style={portraitTiming("0.9s", "0.15s")}
          >
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 animate-portrait-orbit rounded-full portrait-shine motion-reduce:hidden"
              style={portraitTiming("20s", "-7s")}
            />
            <div class="relative size-full overflow-hidden rounded-full border border-white/50 bg-white/30 dark:border-white/15 dark:bg-zinc-900/60">
              <Image
                class="size-full rounded-full object-cover"
                src={meImg}
                srcset={`${meImgSmall} 1x, ${meImg} 2x`}
                sizes="(min-width: 640px) 240px, 160px"
                width="240"
                height="240"
                alt={t("home_page_portrait_alt")}
                fetchpriority="high"
                lazy={false}
              />
            </div>
          </div>
        </div>
      </ScrollReveal>

      <div class="min-w-0 lg:col-start-1 lg:row-start-2">
        <ScrollReveal class="max-w-2xl text-left text-sm/relaxed sm:text-base/relaxed [&_strong]:strong-copy">
          <Markup html={t("home_page_description_1")} as="p" />
        </ScrollReveal>

        <ScrollReveal class="mt-6 flex flex-wrap gap-3 sm:mt-8">
          <HomeCtaLinks location="Home hero" />
        </ScrollReveal>
      </div>
    </section>
  );
};
