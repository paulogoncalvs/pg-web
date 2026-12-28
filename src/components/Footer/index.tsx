import type { FunctionalComponent } from "preact";

import arrowDiagonalIcon from "@/assets/icons/arrow_diagonal.svg";
import axeLogo from "@/assets/icons/logos/axe.svg";
import dockerLogo from "@/assets/icons/logos/docker.svg";
import expressLogo from "@/assets/icons/logos/express.svg";
import gaLogo from "@/assets/icons/logos/ga.svg";
import githubLogo from "@/assets/icons/logos/github.svg";
import mdxLogo from "@/assets/icons/logos/mdx.svg";
import nodejsLogo from "@/assets/icons/logos/nodejs.svg";
import oxcLogo from "@/assets/icons/logos/oxc.svg";
import playwrigthLogo from "@/assets/icons/logos/playwright.svg";
import pnpmLogo from "@/assets/icons/logos/pnpm.svg";
import preactLogo from "@/assets/icons/logos/preact.svg";
import tailwindLogo from "@/assets/icons/logos/tailwind.svg";
import typeScriptLogo from "@/assets/icons/logos/typescript.svg";
import viteLogo from "@/assets/icons/logos/vite.svg";
import vitestLogo from "@/assets/icons/logos/vitest.svg";
import workboxLogo from "@/assets/icons/logos/workbox.svg";
import mailIcon from "@/assets/icons/mail.svg";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { Popup } from "@/components/Popup";
import { SocialLinks } from "@/components/SocialLinks";
import { Tooltip } from "@/components/Tooltip";
import { githubRepoUrl } from "@/config/global/socialLinks";
import { getRouteView } from "@/config/routes";
import { useTranslate } from "@/modules/i18n";
import { useRouter } from "@/modules/router";
import { trackLinkClick } from "@/modules/tracking/ga4";
import { classNames } from "@/utils/classNames";

const initialYear = 2021;
const currentYear = new Date().getFullYear();

const logos = [
  { href: "https://www.typescriptlang.org/", label: "TypeScript", src: typeScriptLogo },
  { href: "https://preactjs.com/", label: "Preact", src: preactLogo },
  { href: "https://vite.dev/", label: "Vite", src: viteLogo },
  { href: "https://pnpm.io/", label: "pnpm", src: pnpmLogo },
  { href: "https://www.docker.com", label: "Docker", src: dockerLogo },
  { href: "https://nodejs.org/", label: "Node.js", src: nodejsLogo },
  { href: "https://developers.google.com/web/tools/workbox", label: "Workbox", src: workboxLogo },
  { href: "https://oxc.rs/", label: "OXC", src: oxcLogo },
  { href: "https://analytics.google.com/", label: "Google Analytics", src: gaLogo },
  { href: "https://tailwindcss.com/", label: "Tailwind CSS", src: tailwindLogo },
  { href: "https://playwright.dev/", label: "Playwright", src: playwrigthLogo },
  { href: "https://vitest.dev/", label: "Vitest", src: vitestLogo },
  { href: "https://www.deque.com/axe/", label: "Axe", src: axeLogo },
  { href: "https://mdxjs.com/", label: "mdx", src: mdxLogo },
  { href: "https://expressjs.com/", label: "Express", src: expressLogo },
] as const;

interface FooterLinkLabelProps {
  htmlFor: string;
  label: string;
}

const FooterLinkLabel: FunctionalComponent<FooterLinkLabelProps> = ({ htmlFor, label }) => {
  const openPopup = (): void => {
    document.getElementById(htmlFor)?.click();
  };

  const togglePopup = (event: Event): void => {
    event.preventDefault();
    openPopup();
  };

  return (
    <>
      {/* CSS-only fallback for no-JS; the button takes over after hydration. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
      <label htmlFor={htmlFor} class="popup-nojs-control cursor-pointer" onClick={togglePopup}>
        <span class="inline-flex items-center gap-1 underline-offset-4 hover:underline">
          {label}
          <Icon src={arrowDiagonalIcon} width="12" height="12" ariaHidden class="shrink-0" />
        </span>
      </label>
      <Button
        type="button"
        class="popup-js-control cursor-pointer rounded-sm text-sm font-medium text-zinc-700 underline-offset-4 focus-ring dark:text-zinc-200"
        aria-haspopup="dialog"
        aria-controls={htmlFor.replace("popup-tog-", "dialog-")}
        onClick={openPopup}
      >
        <span class="inline-flex items-center gap-1 underline-offset-4 hover:underline">
          {label}
          <Icon src={arrowDiagonalIcon} width="12" height="12" ariaHidden class="shrink-0" />
        </span>
      </Button>
    </>
  );
};

export const Footer: FunctionalComponent = () => {
  const { t } = useTranslate();
  const { url } = useRouter();
  const view = getRouteView(url);
  const isHome = view === "Home";
  const isContact = view === "Contact";

  const sourceCodeLink = (
    <Link
      href={githubRepoUrl}
      class="interactive interactive-icon interactive-xs"
      newWindow
      onClick={(): void => trackLinkClick("Footer", "GitHub")}
    >
      <Icon src={githubLogo} width="16" height="16" ariaHidden />
      {t("footer_description_1_link_text")}
    </Link>
  );

  return (
    <footer class="border-t hairline">
      {!isHome && (
        <div class="footer-shell flex flex-col gap-8 py-14 sm:flex-row sm:items-start sm:justify-between">
          <div class="max-w-sm">
            <p class="text-lg font-bold tracking-tight">{t("home_page_hero_title")}</p>
            <p class="mt-2 body-copy">{t("footer_tagline")}</p>
          </div>
          <div class="flex flex-col items-start gap-4 sm:items-end">
            <div class="-ml-3 flex items-center gap-1 sm:-mr-3 sm:ml-0">
              <SocialLinks />
            </div>
            {!isContact && (
              <Link
                useRouter
                href="/contact/"
                class="interactive gap-2 interactive-sm"
                onClick={(): void => trackLinkClick("Footer", "Contact")}
              >
                <Icon src={mailIcon} width="16" height="16" ariaHidden />
                {t("home_page_cta_contact")}
              </Link>
            )}
          </div>
        </div>
      )}

      <div class={classNames("footer-shell", isHome ? "py-10" : "pb-14")}>
        <div class={isHome ? "" : "border-t hairline pt-14"}>
          <p class="eyebrow">{t("footer_technologies_title")}</p>
          <ul class="mt-3 -ml-3 flex flex-wrap items-center gap-1">
            {logos.map((logo) => (
              <li key={logo.label}>
                <Tooltip content={logo.label}>
                  <Link
                    href={logo.href}
                    class="icon-link translate-up"
                    ariaLabel={logo.label}
                    newWindow
                  >
                    <Icon src={logo.src} width="28" height="28" ariaHidden />
                  </Link>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div class="border-t hairline">
        <div class="footer-shell flex flex-col gap-3 py-6 meta-copy">
          <nav
            aria-label={t("footer_site_links_label")}
            class="flex flex-wrap items-center gap-x-5 gap-y-2"
          >
            <Link useRouter href="/about/" class="underline-offset-4 hover:underline">
              {t("sidedrawer_menu_link_about")}
            </Link>
            <Link useRouter href="/privacy/" class="underline-offset-4 hover:underline">
              {t("footer_privacy_link")}
            </Link>
            <Link useRouter href="/accessibility/" class="underline-offset-4 hover:underline">
              {t("footer_accessibility_link")}
            </Link>
            <Link
              href="/feed.xml"
              class="underline-offset-4 hover:underline"
              newWindow
              ariaLabel={t("footer_rss_link")}
            >
              {t("footer_rss_link")}
            </Link>
          </nav>

          <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:pr-20 xl:pr-6">
            <p class="font-medium">
              paulogoncalves.dev ©️ {initialYear}{" "}
              {currentYear > initialYear ? `- ${currentYear}` : ""} — MIT
            </p>
            <div class="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
              <FooterLinkLabel
                htmlFor="popup-tog-source-code"
                label={t("footer_source_code_label")}
              />
              <FooterLinkLabel htmlFor="popup-tog-recaptcha" label={t("footer_recaptcha_notice")} />
            </div>
          </div>
        </div>
      </div>

      <Popup title={t("footer_source_code_label")} id="source-code">
        <p>{t("footer_description_1", { link: sourceCodeLink }, false)}</p>
      </Popup>

      <Popup title={t("footer_recaptcha_label")} id="recaptcha">
        <p>
          {t(
            "footer_description_2",
            {
              privacy: (
                <Link
                  href="https://policies.google.com/privacy"
                  class="underline"
                  newWindow
                  ariaLabel={t("footer_recaptcha_privacy_link_text")}
                >
                  {t("footer_recaptcha_privacy_link_text")}
                </Link>
              ),
              terms: (
                <Link
                  href="https://policies.google.com/terms"
                  class="underline"
                  newWindow
                  ariaLabel={t("footer_recaptcha_terms_link_text")}
                >
                  {t("footer_recaptcha_terms_link_text")}
                </Link>
              ),
            },
            false,
          )}
        </p>
      </Popup>
    </footer>
  );
};
