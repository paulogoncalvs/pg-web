import type { FunctionalComponent, JSX } from "preact";

import { useCallback, useContext, useId, useMemo, useRef } from "preact/hooks";
import { useLocation } from "wouter-preact";

import arrowBackIcon from "@/assets/icons/arrow_back.svg";
import closeIcon from "@/assets/icons/close.svg";
import { Button } from "@/components/Button";
import { Collapsible } from "@/components/Collapsible";
import { Icon } from "@/components/Icon";
import { LanguageSelector } from "@/components/LanguageSelector";
import { Link } from "@/components/Link";
import { SocialLinks } from "@/components/SocialLinks";
import { Switch } from "@/components/Switch";
import { ToggleTheme } from "@/components/ToggleTheme";
import { Tooltip } from "@/components/Tooltip";
import { menuItems } from "@/config/routes";
import { useCloseOnBack } from "@/hooks/useCloseOnBack";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useLinkNavigation } from "@/hooks/useLinkNavigation";
import { saveAnimations } from "@/modules/animations";
import { setCookieConsent } from "@/modules/cookieConsent";
import { FontSize, saveFontSize } from "@/modules/fontSize";
import { useTranslate } from "@/modules/i18n";
import { localizePath, stripLanguagePrefix, useLanguage } from "@/modules/language";
import { StoreContext } from "@/modules/store";
import { trackLinkClick } from "@/modules/tracking/ga4";
import { classNames } from "@/utils/classNames";
import { interactiveActive } from "@/utils/interactive";
import { isModifiedClick } from "@/utils/isModifiedClick";

interface FontSizeOptionProps {
  value: FontSize;
  checked: boolean;
  label: string;
  onChange: (value: FontSize) => void;
  children: string;
}

const FontSizeOption: FunctionalComponent<FontSizeOptionProps> = ({
  value,
  checked,
  label,
  onChange,
  children,
}) => (
  <label class="relative cursor-pointer">
    <input
      type="radio"
      name="font-size"
      class="peer sr-only"
      checked={checked}
      aria-label={label}
      onChange={() => onChange(value)}
    />
    <span class="relative block px-3 py-1 text-xs leading-none font-medium text-zinc-700 transition-colors duration-300 peer-checked:bg-zinc-900 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-zinc-400 hover:bg-zinc-900 hover:text-white dark:text-zinc-300 dark:peer-checked:bg-white dark:peer-checked:text-zinc-900 dark:peer-focus-visible:outline-zinc-500 dark:hover:bg-white dark:hover:text-zinc-900">
      {children}
    </span>
  </label>
);

export const SideDrawer: FunctionalComponent = (): JSX.Element => {
  const {
    isSideDrawerOpen,
    animationsEnabled = false,
    fontSize,
    cookiesEnabled = false,
    dispatch,
  } = useContext(StoreContext);
  const { t } = useTranslate();
  const { lang } = useLanguage();
  const [location] = useLocation();
  const { navigateTo } = useLinkNavigation();
  const panelRef = useRef<HTMLDivElement>(null);
  const fontSizeLabelId = useId();

  useFocusTrap(panelRef, Boolean(isSideDrawerOpen), { focusContainer: true });

  const closeDrawer = useCallback(() => {
    dispatch({ type: "SET_SIDE_DRAWER", payload: { isSideDrawerOpen: false } });
  }, [dispatch]);

  const setFontSize = useCallback(
    (value: FontSize) => {
      saveFontSize(value);
      dispatch({ type: "SET_FONT_SIZE", payload: { fontSize: value } });
    },
    [dispatch],
  );

  const setAnimations = useCallback(
    (value: boolean) => {
      saveAnimations(value);
      dispatch({ type: "SET_ANIMATIONS", payload: { animationsEnabled: value } });
    },
    [dispatch],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeDrawer();
      }
    },
    [closeDrawer],
  );

  const handleMenuClick = useCallback(
    (e: Event, href: string, labelKey: string) => {
      if (isModifiedClick(e)) {
        return;
      }

      trackLinkClick("SideDrawer Menu Link", labelKey);
      closeDrawer();
      navigateTo(e, localizePath(href, lang), { replace: true });
    },
    [closeDrawer, navigateTo, lang],
  );

  useCloseOnBack(Boolean(isSideDrawerOpen), closeDrawer);

  const items = useMemo(() => {
    const currentPath = stripLanguagePrefix(location);
    const normalizedPath = currentPath.endsWith("/") ? currentPath : `${currentPath}/`;

    return Object.keys(menuItems).map((item) => ({
      href: item,
      labelKey: menuItems[item].labelKey,
      isActive:
        normalizedPath === item || (item === "/blog/" && normalizedPath.startsWith("/blog/")),
    }));
  }, [location]);

  const fontSizeSummary =
    fontSize === FontSize.Large
      ? t("sidedrawer_font_size_large")
      : t("sidedrawer_font_size_normal");

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <aside id="side-drawer" aria-label={t("sidedrawer_menu_label")} onKeyDown={handleKeyDown}>
      <input
        id="sd-tog"
        type="checkbox"
        checked={Boolean(isSideDrawerOpen)}
        onChange={(e) =>
          dispatch({
            type: "SET_SIDE_DRAWER",
            payload: { isSideDrawerOpen: e.currentTarget.checked },
          })
        }
        class="peer sr-only"
        aria-label={t("sidedrawer_menu")}
        aria-controls="side-drawer-panel"
      />
      <div class="drawer-nojs-control fixed inset-0 z-30 hidden cursor-pointer overlay-surface peer-checked:block">
        <label htmlFor="sd-tog" aria-hidden="true" class="absolute inset-0 cursor-pointer">
          <span class="sr-only">{t("sidedrawer_close")}</span>
        </label>
      </div>
      <div
        ref={panelRef}
        id="side-drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-label={t("sidedrawer_menu_label")}
        tabIndex={-1}
        class="invisible fixed top-0 right-0 z-40 flex h-dvh w-[min(22rem,88vw)] translate-x-full flex-col overflow-y-auto overscroll-contain rounded-tl-xl rounded-bl-xl border-b border-l border-white/50 glass-panel shadow-xl outline-none peer-checked:visible peer-checked:translate-x-0 motion-safe:transition-[translate,visibility] motion-safe:duration-200 motion-safe:ease-in-out sm:w-[24rem] lg:w-[26rem] dark:border-white/10"
      >
        <div class="flex items-center justify-between pt-[calc(1rem+env(safe-area-inset-top))] pr-4 pb-4 pl-6">
          <div class="flex items-center gap-4">
            <LanguageSelector replaceNavigation />
            <ToggleTheme class="p-2" />
          </div>
          <Tooltip content={t("sidedrawer_close")} delay={500}>
            {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
            <label
              htmlFor="sd-tog"
              class="drawer-nojs-control icon-control"
              onClick={(event) => {
                event.preventDefault();
                closeDrawer();
              }}
            >
              <Icon src={closeIcon} ariaHidden />
            </label>
            <Button
              type="button"
              ariaLabel={t("sidedrawer_close")}
              class="drawer-js-control icon-control"
              onClick={closeDrawer}
            >
              <Icon src={closeIcon} ariaHidden />
            </Button>
          </Tooltip>
        </div>
        <nav
          class="flex flex-col gap-2.5 border-t glass-divider p-6"
          aria-label={t("sidedrawer_menu_label")}
        >
          <span class="eyebrow">{t("sidedrawer_menu")}</span>
          {items.map((item) => (
            <Link
              key={item.href}
              useRouter
              aria-current={item.isActive ? "page" : undefined}
              class={classNames(
                "interactive w-full !justify-between interactive-md !text-left",
                item.isActive && interactiveActive,
              )}
              href={item.href}
              onClick={(e: Event) => handleMenuClick(e, item.href, item.labelKey)}
            >
              <span>{t(item.labelKey)}</span>
              <Icon src={arrowBackIcon} class="size-3 rotate-180 opacity-60" ariaHidden />
            </Link>
          ))}
        </nav>
        <div class="mt-auto flex flex-col">
          <div class="border-t border-b glass-divider bg-linear-to-br from-transparent to-black/3 dark:to-white/3">
            <Collapsible
              title={t("sidedrawer_settings")}
              summary={fontSizeSummary}
              summaryClass="p-6"
              contentClass="px-6 pb-6"
            >
              <div class="flex flex-col gap-2.5">
                <div class="setting-row" role="radiogroup" aria-labelledby={fontSizeLabelId}>
                  <span id={fontSizeLabelId}>{t("sidedrawer_font_size")}</span>
                  <div class="relative flex overflow-hidden rounded-full border border-white/50 bg-white/40 shadow-sm before:pointer-events-none before:absolute before:inset-0 before:bg-linear-to-br before:from-white/60 before:to-transparent before:opacity-75 dark:border-white/15 dark:bg-zinc-800/25">
                    <FontSizeOption
                      value={FontSize.Normal}
                      checked={fontSize === FontSize.Normal}
                      label={t("sidedrawer_font_size_normal")}
                      onChange={setFontSize}
                    >
                      A
                    </FontSizeOption>
                    <FontSizeOption
                      value={FontSize.Large}
                      checked={fontSize === FontSize.Large}
                      label={t("sidedrawer_font_size_large")}
                      onChange={setFontSize}
                    >
                      A+
                    </FontSizeOption>
                  </div>
                </div>
                <div class="setting-row">
                  <span>{t("sidedrawer_animations")}</span>
                  <Switch
                    checked={animationsEnabled}
                    onChange={setAnimations}
                    label={t("sidedrawer_animations")}
                  />
                </div>
                <div class="setting-row">
                  <span>{t("sidedrawer_cookies")}</span>
                  <Switch
                    checked={cookiesEnabled}
                    onChange={(v) => {
                      setCookieConsent(v ? "granted" : "denied");
                      dispatch({ type: "SET_COOKIES", payload: { cookiesEnabled: v } });
                    }}
                    label={t("sidedrawer_cookies")}
                  />
                </div>
              </div>
            </Collapsible>
          </div>
          <div class="flex justify-center gap-2 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:gap-4">
            <SocialLinks />
          </div>
        </div>
      </div>
    </aside>
  );
};
