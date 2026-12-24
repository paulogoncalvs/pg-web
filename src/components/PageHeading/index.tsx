import type { ComponentChildren, FunctionalComponent } from "preact";

import { ScrollReveal } from "@/components/ScrollReveal";
import { classNames } from "@/utils/classNames";

interface PageHeadingProps {
  title: ComponentChildren;
  subtitle: ComponentChildren;
  class?: string;
  titleClass?: string;
  subtitleClass?: string;
}

export const PageHeading: FunctionalComponent<PageHeadingProps> = ({
  title,
  subtitle,
  class: classes = "",
  titleClass = "text-4xl sm:text-5xl",
  subtitleClass = "mt-3 max-w-2xl text-base/relaxed tracking-normal sm:text-lg",
}) => (
  <h1 class={classes || undefined}>
    <ScrollReveal as="span" class={titleClass} forceVisible>
      {title}
    </ScrollReveal>
    <ScrollReveal as="span" class={classNames("font-normal muted-copy normal-case", subtitleClass)}>
      {subtitle}
    </ScrollReveal>
  </h1>
);
