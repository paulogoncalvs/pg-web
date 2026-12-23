import type { FunctionalComponent } from "preact";

import { ErrorPageLayout } from "@/components/ErrorPageLayout";
import { useTranslate } from "@/modules/i18n";

import { NotFoundIllustration } from "./NotFoundIllustration";

const NotFoundPage: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <ErrorPageLayout
      eyebrow={t("not_found_page_eyebrow")}
      title={t("not_found_page_title")}
      subtitle={t("not_found_page_subtitle")}
      buttonLabel={t("not_found_page_button_label")}
      illustration={<NotFoundIllustration />}
    />
  );
};

export default NotFoundPage;
