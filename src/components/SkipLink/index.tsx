import type { FunctionalComponent } from "preact";

import { useTranslate } from "@/modules/i18n";

export const SkipLink: FunctionalComponent = () => {
  const { t } = useTranslate();

  return (
    <a href="#main-content" class="skip-link">
      {t("accessibility_skip_to_content")}
    </a>
  );
};
