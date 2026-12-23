import type { FunctionalComponent } from "preact";

import { useId } from "preact/hooks";

import { BlogMeta } from "@/components/BlogMeta";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Tag } from "@/components/Tag";
import { useTranslate } from "@/modules/i18n";
import { localizePath } from "@/modules/language";

import type { BlogPost } from "./posts";

import { useBlogNavigation } from "./useBlogNavigation";

interface RelatedPostsProps {
  posts: BlogPost[];
}

export const RelatedPosts: FunctionalComponent<RelatedPostsProps> = ({ posts }) => {
  const { t, l: lang } = useTranslate();
  const { navigateTo } = useBlogNavigation();
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} class="mt-12 border-t hairline pt-10">
      <ScrollReveal direction="up">
        <h2 id={headingId} class="text-2xl tracking-tight sm:text-3xl">
          {t("blog_related_title")}
        </h2>
        <p class="mt-2 body-copy">{t("blog_related_subtitle")}</p>
      </ScrollReveal>

      <div class="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const href = localizePath(`/blog/${post.slug}/`, lang);

          return (
            <ScrollReveal key={post.slug} class="flex">
              <a
                href={href}
                onClick={(event) => navigateTo(event, href)}
                class="group interactive-card w-full"
              >
                <article class="flex h-full flex-col">
                  <BlogMeta date={post.date} readingTime={post.readingTime} class="self-start" />

                  <h3 class="mt-3 text-lg leading-snug tracking-tight">{post.title}</h3>

                  <p class="mt-2 line-clamp-2 body-copy">{post.description}</p>

                  {post.tags.length > 0 && (
                    <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-5">
                      {post.tags.map((tag) => (
                        <Tag key={tag} tag={tag} />
                      ))}
                    </div>
                  )}
                </article>
              </a>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
};
