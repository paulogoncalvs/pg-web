import type { FunctionalComponent } from "preact";

import { Link } from "@/components/Link";
import { socialLinks } from "@/config/global/socialLinks";
import { useTranslate } from "@/modules/i18n";
import { trackLinkClick } from "@/modules/tracking/ga4";

const linkedInLink = socialLinks.find((link) => link.platform === "linkedin");

interface HomeCtaLinksProps {
  location: string;
}

export const HomeCtaLinks: FunctionalComponent<HomeCtaLinksProps> = ({ location }) => {
  const { t } = useTranslate();

  return (
    <>
      <Link useRouter href="/contact/" class="button-primary">
        {t("home_page_cta_contact")}
      </Link>
      <Link
        href={linkedInLink?.url}
        newWindow
        ariaLabel="LinkedIn"
        class="button-secondary"
        onClick={() => trackLinkClick(location, "LinkedIn")}
      >
        LinkedIn
      </Link>
    </>
  );
};
