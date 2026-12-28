import type { FunctionalComponent } from "preact";

import { useCallback, useEffect, useId, useRef, useState } from "preact/hooks";

import enIcon from "@/assets/icons/lang_en.svg";
import ptIcon from "@/assets/icons/lang_pt.svg";
import { Icon } from "@/components/Icon";
import { Tooltip } from "@/components/Tooltip";
import { getAvailableLanguages, useTranslate } from "@/modules/i18n";
import { localizePath, stripLanguagePrefix, type Language } from "@/modules/language";
import { useRouterLocation } from "@/modules/router";
import { classNames } from "@/utils/classNames";
import { isModifiedClick } from "@/utils/isModifiedClick";

interface LanguageSelectorProps {
  class?: string;
  replaceNavigation?: boolean;
}

const langIcons: Record<string, IconSrc> = {
  en: enIcon,
  pt: ptIcon,
};

export const LanguageSelector: FunctionalComponent<LanguageSelectorProps> = ({
  class: classes,
  replaceNavigation = false,
}) => {
  const [location, setLocation] = useRouterLocation();
  const { t, l } = useTranslate();
  const checkboxId = useId();
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        checkboxRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const getLanguageHref = useCallback(
    (code: Language): string => {
      const path = stripLanguagePrefix(location || "/");

      if (typeof window === "undefined") {
        return localizePath(path, code);
      }

      return localizePath(`${path}${window.location.search}${window.location.hash}`, code);
    },
    [location],
  );

  const handleLanguageClick = (event: MouseEvent, code: Language): void => {
    if (isModifiedClick(event)) {
      return;
    }

    event.preventDefault();
    setLocation(getLanguageHref(code), replaceNavigation ? { replace: true } : undefined);
    setOpen(false);
  };

  const handleBlur = (e: FocusEvent): void => {
    if (containerRef.current && !containerRef.current.contains(e.relatedTarget as Node)) {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      class={classNames(
        "icon-wrapper rounded-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-zinc-400",
        classes,
      )}
      onBlur={handleBlur}
    >
      <input
        ref={checkboxRef}
        type="checkbox"
        id={checkboxId}
        class="peer sr-only"
        checked={open}
        onChange={(e) => setOpen(e.currentTarget.checked)}
        aria-label={t("language_selection")}
        aria-controls={listboxId}
        aria-expanded={open}
      />
      <Tooltip
        content={t("language_selection")}
        hideOnOutsideClick
        forcedHide={open}
        class="left-full"
      >
        {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
        <label
          htmlFor={checkboxId}
          class="cursor-pointer p-2.5"
          onClick={(event) => {
            event.preventDefault();
            setOpen((isOpen) => !isOpen);
          }}
        >
          <span class="block overflow-hidden rounded-full">
            <Icon src={langIcons[l]} width="20" height="20" />
          </span>
        </label>
      </Tooltip>
      <div
        id={listboxId}
        class="absolute top-full left-0 z-50 mt-1 hidden min-w-full overflow-hidden rounded-xl border border-white/50 glass-panel shadow-lg peer-checked:block dark:border-white/15"
        role="listbox"
        aria-label={t("language_selection")}
      >
        {getAvailableLanguages().map((code: Language) => (
          <a
            key={code}
            href={getLanguageHref(code)}
            role="option"
            aria-selected={code === l}
            onClick={(event) => handleLanguageClick(event, code)}
            class={classNames(
              "flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs font-medium",
              code === l
                ? "bg-zinc-200 dark:bg-zinc-700"
                : "hover:bg-zinc-100 dark:hover:bg-zinc-700",
            )}
          >
            <span class="overflow-hidden rounded-full">
              <Icon src={langIcons[code]} width="18" height="18" />
            </span>
            <span>{t(`language_${code}`)}</span>
          </a>
        ))}
      </div>
    </div>
  );
};
