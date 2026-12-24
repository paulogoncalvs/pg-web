import type { ComponentChildren, FunctionalComponent } from "preact";

import { useEffect, useRef } from "preact/hooks";

import chevronDownIcon from "@/assets/icons/chevron_down.svg";
import { Icon } from "@/components/Icon";
import { classNames } from "@/utils/classNames";

interface CollapsibleProps {
  title: string;
  summary?: string;
  children: ComponentChildren;
  defaultOpen?: boolean;
  class?: string;
  summaryClass?: string;
  contentClass?: string;
}

export const Collapsible: FunctionalComponent<CollapsibleProps> = ({
  title,
  summary,
  children,
  defaultOpen = false,
  class: classes = "",
  summaryClass = "",
  contentClass = "",
}) => {
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) {
      return;
    }
    initialized.current = true;
    if (detailsRef.current && defaultOpen) {
      detailsRef.current.open = true;
    }
  }, [defaultOpen]);

  return (
    <details ref={detailsRef} class={classNames("group", classes)}>
      <summary
        class={classNames(
          "flex cursor-pointer items-center justify-between bg-transparent p-0 text-xs font-bold tracking-widest uppercase transition-colors hover:text-zinc-600 dark:hover:text-zinc-400",
          summaryClass,
        )}
      >
        <span>{title}</span>
        <span class="flex items-center gap-2">
          {summary && (
            <span class="text-[0.65rem] font-medium tracking-normal muted-copy normal-case group-open:hidden">
              {summary}
            </span>
          )}
          <Icon
            src={chevronDownIcon}
            width="12"
            height="12"
            ariaHidden
            class="transition-transform duration-300 group-open:rotate-180"
          />
        </span>
      </summary>
      <div
        class={classNames(
          "max-h-0 overflow-hidden opacity-0 transition-all duration-300 ease-out group-open:max-h-[5000px] group-open:opacity-100",
          contentClass,
        )}
      >
        {children}
      </div>
    </details>
  );
};
