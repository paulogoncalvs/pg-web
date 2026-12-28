import type { FunctionalComponent, JSX } from "preact";

import { useCallback, useEffect, useRef, useState } from "preact/hooks";

import closeIcon from "@/assets/icons/close.svg";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Overlay } from "@/components/Overlay";
import { useCloseOnBack } from "@/hooks/useCloseOnBack";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useTranslate } from "@/modules/i18n";

interface PopupProps {
  title?: string;
  id: string;
  closeOnOverlayClick?: boolean;
  children: JSX.Element | string;
}

export const Popup: FunctionalComponent<PopupProps> = ({
  title,
  id,
  closeOnOverlayClick = true,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslate();

  useFocusTrap(dialogRef, isOpen);

  const close = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.checked = false;
    }
    setIsOpen(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  useCloseOnBack(isOpen, close);

  return (
    <div>
      <input
        ref={inputRef}
        id={`popup-tog-${id}`}
        type="checkbox"
        class="popup-toggle peer sr-only"
        onChange={(e) => setIsOpen(e.currentTarget.checked)}
        aria-label={t("popup_toggle")}
        aria-controls={`dialog-${id}`}
      />
      <Overlay isOpen={isOpen} onClose={closeOnOverlayClick ? close : undefined} />
      {/* oxlint-disable jsx-a11y/prefer-tag-over-role */}
      <div
        ref={dialogRef}
        id={`dialog-${id}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `dialog-title-${id}` : undefined}
        class="pointer-events-none invisible fixed inset-x-0 bottom-0 z-50 w-full rounded-t-xl border border-white glass-panel px-6 pt-4 pb-8 shadow-[0_-5px_20px_rgba(0,0,0,0.22)] transition-all duration-300 peer-checked:pointer-events-auto peer-checked:visible motion-reduce:transition-none max-sm:translate-y-full max-sm:peer-checked:translate-y-0 sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-lg sm:-translate-1/2 sm:rounded-xl sm:py-6 sm:opacity-0 sm:shadow-xl sm:peer-checked:opacity-100 dark:border-white/10 dark:text-white"
      >
        <div class="mb-2 flex justify-center sm:hidden">
          <div class="h-1.5 w-10 rounded-full bg-black/20 dark:bg-white/20" />
        </div>
        <div class="flex items-center justify-between">
          {title ? (
            <h2 id={`dialog-title-${id}`} class="text-lg font-bold">
              {title}
            </h2>
          ) : (
            <div />
          )}
          {/* CSS-only fallback for no-JS; the button takes over after hydration. */}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
          <label
            htmlFor={`popup-tog-${id}`}
            class="popup-nojs-control icon-link -mt-2 -mr-2 p-2 focus-ring"
            onClick={(event) => {
              event.preventDefault();
              close();
            }}
            aria-label={t("popup_close")}
          >
            <span class="pointer-events-none flex">
              <Icon src={closeIcon} ariaHidden />
            </span>
          </label>
          <Button
            type="button"
            ariaLabel={t("popup_close")}
            class="popup-js-control icon-link -mt-2 -mr-2 p-2 focus-ring"
            onClick={close}
          >
            <span class="pointer-events-none flex">
              <Icon src={closeIcon} ariaHidden />
            </span>
          </Button>
        </div>
        <div class="mt-4">{children}</div>
      </div>
      {/* oxlint-enable jsx-a11y/prefer-tag-over-role */}
    </div>
  );
};
