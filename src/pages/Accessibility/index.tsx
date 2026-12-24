import type { FunctionalComponent } from "preact";

import { DocumentPage, DocumentSection } from "@/components/DocumentPage";
import { Link } from "@/components/Link";
import { contactEmail } from "@/config/global/constants";
import { useTranslate } from "@/modules/i18n";

import { AccessibilityIllustration } from "./AccessibilityIllustration";

const AccessibilityPage: FunctionalComponent = () => {
  const { t } = useTranslate();

  const measures = [
    t("accessibility_page_measures_1"),
    t("accessibility_page_measures_2"),
    t("accessibility_page_measures_3"),
    t("accessibility_page_measures_4"),
    t("accessibility_page_measures_5"),
    t("accessibility_page_measures_6"),
  ];

  return (
    <DocumentPage
      title={t("accessibility_page_title")}
      subtitle={t("accessibility_page_subtitle")}
      updated={t("accessibility_page_updated")}
      illustration={<AccessibilityIllustration />}
    >
      <p class="body-copy">{t("accessibility_page_intro")}</p>

      <DocumentSection title={t("accessibility_page_commitment_title")}>
        <p>{t("accessibility_page_commitment_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("accessibility_page_measures_title")}>
        <ul class="list-disc space-y-2 pl-5">
          {measures.map((measure) => (
            <li key={measure}>{measure}</li>
          ))}
        </ul>
      </DocumentSection>

      <DocumentSection title={t("accessibility_page_testing_title")}>
        <p>{t("accessibility_page_testing_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("accessibility_page_limitations_title")}>
        <p>{t("accessibility_page_limitations_body")}</p>
      </DocumentSection>

      <DocumentSection title={t("accessibility_page_feedback_title")}>
        <p>
          {t(
            "accessibility_page_feedback_body",
            {
              email: <Link href={`mailto:${contactEmail}`}>{contactEmail}</Link>,
            },
            false,
          )}
        </p>
      </DocumentSection>
    </DocumentPage>
  );
};

export default AccessibilityPage;
