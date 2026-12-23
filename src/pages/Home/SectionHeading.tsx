import type { FunctionalComponent } from "preact";

import { ScrollReveal } from "@/components/ScrollReveal";
import { classNames } from "@/utils/classNames";

interface SectionHeadingProps {
  title: string;
  summary: string;
  class?: string;
}

export const SectionHeading: FunctionalComponent<SectionHeadingProps> = ({
  title,
  summary,
  class: classes,
}) => (
  <div class={classNames("max-w-xl", classes)}>
    <ScrollReveal as="h2" class="m-0">
      {title}
    </ScrollReveal>
    <ScrollReveal as="p" class="mt-2 body-copy">
      {summary}
    </ScrollReveal>
  </div>
);
