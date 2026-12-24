import type { FunctionalComponent } from "preact";

import { ErrorPageLayout } from "@/components/ErrorPageLayout";
import { Markup } from "@/components/Markup";
import { useTranslate } from "@/modules/i18n";

import { OfflineIllustration } from "./OfflineIllustration";

const OfflinePage: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <ErrorPageLayout
      eyebrow={t("offline_page_eyebrow")}
      title={t("offline_page_title")}
      subtitle={t("offline_page_subtitle")}
      buttonLabel={t("offline_page_button_label")}
      illustration={<OfflineIllustration />}
    >
      <Markup html={t("offline_page_description")} as="p" />
    </ErrorPageLayout>
  );
};

export default OfflinePage;
