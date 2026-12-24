import type { FunctionalComponent } from "preact";

import { useCallback } from "preact/hooks";
import { useLocation, useSearch } from "wouter-preact";

import arrowBackIcon from "@/assets/icons/arrow_back.svg";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { useLinkNavigation } from "@/hooks/useLinkNavigation";
import { useTranslate } from "@/modules/i18n";
import { stripBlogPagePath } from "@/utils/blog";
import { classNames } from "@/utils/classNames";
import { interactiveActive } from "@/utils/interactive";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
}

const linkBase = "interactive interactive-sm h-9";
const directionLink = "gap-1.5";
const pageLink = "min-w-9 px-2.5";

const hrefForPage = (path: string, search: string, page: number): string => {
  const basePath = stripBlogPagePath(path);
  const pagePath = page <= 1 ? basePath : `${basePath}page/${page}/`;
  const params = new URLSearchParams(search);
  params.delete("page");
  const qs = params.toString();
  return qs ? `${pagePath}?${qs}` : pagePath;
};

interface PaginationArrowProps {
  direction: "previous" | "next";
  href: string;
  disabled: boolean;
  label: string;
  onClick: (event: Event) => void;
}

const PaginationArrow: FunctionalComponent<PaginationArrowProps> = ({
  direction,
  href,
  disabled,
  label,
  onClick,
}) => {
  const isNext = direction === "next";
  const icon = (
    <Icon src={arrowBackIcon} class={classNames("size-3.5", isNext && "rotate-180")} aria-hidden />
  );
  const content = (
    <>
      {!isNext && icon}
      <span class="hidden sm:inline">{label}</span>
      {isNext && icon}
    </>
  );
  const classes = classNames(linkBase, directionLink, disabled && "pointer-events-none opacity-50");

  if (disabled) {
    return (
      <span class={classes} aria-disabled="true">
        {content}
      </span>
    );
  }

  return (
    <Link href={href} onClick={onClick} class={classes} ariaLabel={label}>
      {content}
    </Link>
  );
};

export const Pagination: FunctionalComponent<PaginationProps> = ({ totalPages, currentPage }) => {
  const { t } = useTranslate();
  const [path] = useLocation();
  const search = useSearch();
  const { navigateTo } = useLinkNavigation();

  const navigateToPage = useCallback(
    (page: number) => (event: Event) => {
      if (page < 1 || page > totalPages) {
        return;
      }

      navigateTo(event, hrefForPage(path, search, page));
    },
    [path, search, navigateTo, totalPages],
  );

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav aria-label={t("blog_pagination_label")} class="flex">
      <div class="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/60 p-1.5 shadow-sm dark:border-white/15 dark:bg-zinc-900/60">
        <PaginationArrow
          direction="previous"
          href={hrefForPage(path, search, currentPage - 1)}
          disabled={currentPage <= 1}
          label={t("blog_pagination_previous")}
          onClick={navigateToPage(currentPage - 1)}
        />

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <Link
            key={page}
            href={hrefForPage(path, search, page)}
            onClick={navigateToPage(page)}
            class={classNames(linkBase, pageLink, currentPage === page && interactiveActive)}
            ariaLabel={`${t("blog_pagination_page")} ${page}`}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </Link>
        ))}

        <PaginationArrow
          direction="next"
          href={hrefForPage(path, search, currentPage + 1)}
          disabled={currentPage >= totalPages}
          label={t("blog_pagination_next")}
          onClick={navigateToPage(currentPage + 1)}
        />
      </div>
    </nav>
  );
};
