import type { FunctionalComponent } from "preact";

import { Spinner } from "@/components/Spinner";
import { useTranslate } from "@/modules/i18n";
import { classNames } from "@/utils/classNames";

interface LoadingContentProps {
  class?: string;
  spinnerClass?: string;
  align?: "start" | "center";
}

export const LoadingContent: FunctionalComponent<LoadingContentProps> = ({
  class: classes,
  spinnerClass,
  align = "center",
}) => {
  const { t } = useTranslate();

  return (
    <div
      class={classNames(
        "flex flex-col gap-3",
        align === "center" ? "items-center" : "items-start",
        classes,
      )}
    >
      <Spinner class={spinnerClass} />
      <p role="status" class="body-copy-strong">
        {t("loading_content")}
      </p>
    </div>
  );
};
