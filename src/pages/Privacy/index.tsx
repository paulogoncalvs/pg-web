import type { FunctionalComponent } from "preact";

import { DocumentPage, DocumentSection } from "@/components/DocumentPage";
import { Link } from "@/components/Link";
import { contactEmail } from "@/config/global/constants";
import { useTranslate } from "@/modules/i18n";

import { PrivacyIllustration } from "./PrivacyIllustration";

const PrivacyPage: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <DocumentPage
      title={t("privacy_page_title")}
      subtitle={t("privacy_page_subtitle")}
      updated={t("privacy_page_updated")}
      illustration={<PrivacyIllustration />}
    >
      <p class="body-copy">{t("privacy_page_intro")}</p>

      <DocumentSection title={t("privacy_page_controller_title")}>
        <p>
          {t(
            "privacy_page_controller_body",
            {
              email: <Link href={`mailto:${contactEmail}`}>{contactEmail}</Link>,
            },
            false,
          )}
        </p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_data_title")}>
        <h3 class="text-base strong-copy">{t("privacy_page_contact_title")}</h3>
        <p>{t("privacy_page_contact_body")}</p>

        <h3 class="text-base strong-copy">{t("privacy_page_analytics_title")}</h3>
        <p>{t("privacy_page_analytics_body")}</p>

        <h3 class="text-base strong-copy">{t("privacy_page_preferences_title")}</h3>
        <p>{t("privacy_page_preferences_body")}</p>

        <h3 class="text-base strong-copy">{t("privacy_page_cache_title")}</h3>
        <p>{t("privacy_page_cache_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_cookies_title")}>
        <p>{t("privacy_page_cookies_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_basis_title")}>
        <p>{t("privacy_page_basis_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_retention_title")}>
        <p>{t("privacy_page_retention_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_third_parties_title")}>
        <p>
          {t(
            "privacy_page_third_parties_body",
            {
              link: (
                <Link
                  href="https://policies.google.com/privacy"
                  class="underline underline-offset-4"
                  newWindow
                  ariaLabel={t("privacy_page_third_parties_link")}
                >
                  {t("privacy_page_third_parties_link")}
                </Link>
              ),
            },
            false,
          )}
        </p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_rights_title")}>
        <p>
          {t(
            "privacy_page_rights_body",
            {
              authority: (
                <Link
                  href="https://www.cnpd.pt/"
                  class="underline underline-offset-4"
                  newWindow
                  ariaLabel={t("privacy_page_rights_link")}
                >
                  {t("privacy_page_rights_link")}
                </Link>
              ),
            },
            false,
          )}
        </p>
      </DocumentSection>

      <DocumentSection title={t("privacy_page_changes_title")}>
        <p>{t("privacy_page_changes_body")}</p>
      </DocumentSection>
    </DocumentPage>
  );
};

export default PrivacyPage;
