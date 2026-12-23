import type { FunctionalComponent } from "preact";

import arrowBackIcon from "@/assets/icons/arrow_back.svg";
import { BlogMeta } from "@/components/BlogMeta";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Tag } from "@/components/Tag";
import { getBlogPostSummaries } from "@/config/routes";
import { useTranslate } from "@/modules/i18n";

import { SectionHeading } from "./SectionHeading";

const latestPostCount = 3;

export const LatestWriting: FunctionalComponent = () => {
  const { t, l: lang } = useTranslate();
  const posts = getBlogPostSummaries(lang).slice(0, latestPostCount);

  return (
    <section
      id="writing"
      class="home-section border-t hairline bg-stone-200/35 py-12 content-auto sm:py-20 dark:bg-zinc-900/15"
    >
      <div class="section-shell">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
          <SectionHeading
            title={t("home_page_writing_title")}
            summary={t("home_page_writing_summary")}
          />
          <ScrollReveal class="shrink-0">
            <Link useRouter href="/blog/" class="interactive gap-1.5 interactive-sm">
              {t("home_page_writing_all")}
              <Icon src={arrowBackIcon} class="size-3 rotate-180" aria-hidden />
            </Link>
          </ScrollReveal>
        </div>

        <div class="mt-6 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {posts.map((post) => (
            <ScrollReveal key={post.slug} class="flex">
              <Link useRouter href={`/blog/${post.slug}/`} class="interactive-card w-full">
                <article class="flex h-full flex-col">
                  <BlogMeta date={post.date} readingTime={post.readingTime} class="self-start" />

                  <h3 class="mt-3 text-lg leading-snug tracking-tight">{post.title}</h3>

                  <p class="mt-2 line-clamp-3 body-copy">{post.description}</p>

                  {post.tags.length > 0 && (
                    <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-4 sm:pt-5">
                      {post.tags.map((tag) => (
                        <Tag key={tag} tag={tag} />
                      ))}
                    </div>
                  )}
                </article>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
