import type { FunctionalComponent } from "preact";

import { useEffect, useState } from "preact/hooks";

import { ScrollReveal } from "@/components/ScrollReveal";
import { useTranslate } from "@/modules/i18n";
import { classNames } from "@/utils/classNames";

export interface TocHeading {
  id: string;
  level: 2 | 3;
  text: string;
}

interface BlogTocProps {
  headings: TocHeading[];
}

export const BlogToc: FunctionalComponent<BlogTocProps> = ({ headings }) => {
  const { t } = useTranslate();
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) {
      return;
    }

    setActiveId(headings[0].id);

    let frame = 0;

    const updateActiveHeading = () => {
      frame = 0;
      const offset = 120;
      let current = headings[0].id;

      for (const heading of headings) {
        const element = document.getElementById(heading.id);

        if (element && element.getBoundingClientRect().top <= offset) {
          current = heading.id;
        }
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(updateActiveHeading);
    };

    updateActiveHeading();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  return (
    <nav aria-label={t("blog_toc_label")} class="hidden self-start lg:sticky lg:top-24 lg:block">
      <ScrollReveal as="p" class="eyebrow" direction="up">
        {t("blog_toc_label")}
      </ScrollReveal>
      <ol class="mt-4 space-y-1">
        {headings.map((heading) => {
          const isActive = heading.id === activeId;

          return (
            <ScrollReveal as="li" key={heading.id} direction="up">
              <a
                href={`#${heading.id}`}
                aria-current={isActive ? "location" : undefined}
                class={classNames(
                  "-ml-px block border-l-2 py-1 text-sm leading-snug transition-colors motion-reduce:transition-none",
                  heading.level === 3 ? "pl-6" : "pl-3",
                  isActive
                    ? "border-zinc-900 font-semibold text-zinc-900 dark:border-zinc-100 dark:text-zinc-100"
                    : "border-transparent muted-copy hover:text-zinc-900 dark:hover:text-zinc-100",
                )}
              >
                {heading.text}
              </a>
            </ScrollReveal>
          );
        })}
      </ol>
    </nav>
  );
};
