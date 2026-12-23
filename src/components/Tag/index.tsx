import type { FunctionalComponent } from "preact";

import { useTranslate } from "@/modules/i18n";

interface TagProps {
  tag: string;
}

export const Tag: FunctionalComponent<TagProps> = ({ tag }) => {
  const { t } = useTranslate();

  return <span class="chip">{t(`tag_${tag}`)}</span>;
};
