import type { ComponentChildren, FunctionalComponent } from "preact";

import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";

interface DocumentPageProps {
  title: string;
  subtitle: string;
  updated?: string;
  illustration?: ComponentChildren;
  children: ComponentChildren;
}

export const DocumentPage: FunctionalComponent<DocumentPageProps> = ({
  title,
  subtitle,
  updated,
  illustration,
  children,
}) => (
  <article class="page-shell">
    <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
      <div class="max-w-3xl min-w-0">
        <PageHeading title={title} subtitle={subtitle} />
        {updated && (
          <ScrollReveal as="p" class="mt-5 meta-copy">
            {updated}
          </ScrollReveal>
        )}
      </div>
      {illustration && (
        <ScrollReveal direction="down" class="hidden md:block">
          {illustration}
        </ScrollReveal>
      )}
    </div>

    <ScrollReveal class="mt-10 max-w-[72ch] border-t hairline pt-10 lg:mt-12">
      {children}
    </ScrollReveal>
  </article>
);

interface DocumentSectionProps {
  title: string;
  children: ComponentChildren;
}

export const DocumentSection: FunctionalComponent<DocumentSectionProps> = ({ title, children }) => (
  <section class="mt-10 first:mt-0">
    <h2 class="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
    <div class="mt-3 space-y-3 body-copy">{children}</div>
  </section>
);
