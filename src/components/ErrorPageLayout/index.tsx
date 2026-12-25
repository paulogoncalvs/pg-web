import type { ComponentChildren, FunctionalComponent } from "preact";

import { Link } from "@/components/Link";
import { PageHeading } from "@/components/PageHeading";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useTranslate } from "@/modules/i18n";

interface ErrorPageLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  href?: string;
  illustration?: ComponentChildren;
  children?: ComponentChildren;
}

export const ErrorPageLayout: FunctionalComponent<ErrorPageLayoutProps> = ({
  eyebrow,
  title,
  subtitle,
  buttonLabel,
  href = "/",
  illustration,
  children,
}) => {
  const { t } = useTranslate();

  return (
    <section class="page-shell">
      <div class="grid gap-8 md:grid-cols-[minmax(0,1fr)_18rem] md:gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
        <div class="min-w-0">
          <ScrollReveal as="p" class="eyebrow" forceVisible>
            {eyebrow}
          </ScrollReveal>
          <PageHeading class="mt-3 max-w-2xl" title={title} subtitle={subtitle} />
          {children && <div class="mt-6 max-w-xl body-copy">{children}</div>}
          <ScrollReveal direction="up" class="mt-8 flex flex-wrap gap-3">
            <Link useRouter class="button-primary" href={href}>
              {buttonLabel}
            </Link>
            <Link useRouter class="button-secondary" href="/blog/">
              {t("error_page_browse_blog")}
            </Link>
          </ScrollReveal>
        </div>
        {illustration && (
          <ScrollReveal direction="down" class="hidden md:block">
            {illustration}
          </ScrollReveal>
        )}
      </div>
    </section>
  );
};
