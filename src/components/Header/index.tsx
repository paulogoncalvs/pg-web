import type { FunctionalComponent } from "preact";

import { useContext } from "preact/hooks";

import burgerIcon from "@/assets/icons/burger.svg";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Link } from "@/components/Link";
import { SocialLinks } from "@/components/SocialLinks";
import { getRouteView } from "@/config/routes";
import { useTranslate } from "@/modules/i18n";
import { StoreContext } from "@/modules/store";

interface LogoProps {
  class?: string;
}

const Logo: FunctionalComponent<LogoProps> = ({ class: cls }) => (
  <svg viewBox="0 0 512 512" class={cls} aria-hidden="true" focusable="false">
    <rect width="512" height="512" class="fill-[#111] dark:fill-white" rx="100" ry="100" />
    <path
      class="fill-white dark:fill-[#111]"
      d="M153 449h36v-40h12c49 0 78-25 78-67s-29-68-78-68h-48zm36-72v-71h11c29 0 42 12 42 36s-13 35-42 35zm191 74c31 0 57-12 67-20v-76h-75v32h42v26c-9 4-23 6-34 6-37 0-58-25-58-57 0-33 20-58 52-58 20 0 30 7 39 16l24-24q-21-24-63-24c-53 0-89 38-89 90 0 51 37 89 95 89"
    />
  </svg>
);

export const Header: FunctionalComponent = () => {
  const { url, isSideDrawerOpen, dispatch } = useContext(StoreContext);
  const { t } = useTranslate();
  const isHome = getRouteView(url) === "Home";

  const openSideDrawer = (event: Event): void => {
    event.preventDefault();
    dispatch({ type: "SET_SIDE_DRAWER", payload: { isSideDrawerOpen: true } });
  };

  return (
    <header class="sticky top-0 z-10 rounded-b-xl border-t-0 border-b hairline bg-linear-to-r from-white/80 via-stone-50/75 to-stone-100/80 shadow-lg shadow-stone-900/5 backdrop-blur-sm md:backdrop-blur-md dark:from-zinc-900/70 dark:via-zinc-900/60 dark:to-zinc-900/70 dark:shadow-black/20">
      <div class="header-shell flex items-center justify-between gap-4 py-3">
        <div class="flex min-w-0 items-center gap-2">
          {!isHome && (
            <Link useRouter href="/" class="group flex min-w-0 items-center gap-3">
              <Logo class="size-10 shrink-0 logo-image" />
              <div class="min-w-0 text-base leading-tight drop-shadow-[0_1px_0_rgba(255,255,255,0.4)] sm:text-lg dark:drop-shadow-[0_1px_0_rgba(0,0,0,0.7)]">
                <div class="truncate font-bold">{t("home_page_title")}</div>
                <span class="block truncate text-xs text-stone-800 lowercase sm:text-sm dark:text-zinc-400">
                  {t("home_page_subtitle")}
                </span>
              </div>
            </Link>
          )}
          {isHome && (
            <>
              <Logo class="mr-3 size-10 shrink-0 logo-image-static" />
              <SocialLinks />
            </>
          )}
        </div>
        <div class="flex shrink-0 justify-end">
          {/* CSS-only fallback for no-JS; the button takes over after hydration. */}
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/click-events-have-key-events */}
          <label
            htmlFor="sd-tog"
            class="drawer-nojs-control icon-control gap-2"
            onClick={openSideDrawer}
          >
            <Icon src={burgerIcon} ariaHidden />
            <span class="hidden text-sm font-medium sm:inline">{t("sidedrawer_menu")}</span>
          </label>
          <Button
            type="button"
            ariaLabel={t("sidedrawer_menu")}
            aria-expanded={Boolean(isSideDrawerOpen)}
            aria-controls="side-drawer-panel"
            aria-haspopup="dialog"
            class="drawer-js-control icon-control gap-2"
            onClick={openSideDrawer}
          >
            <Icon src={burgerIcon} ariaHidden />
            <span class="hidden text-sm font-medium sm:inline">{t("sidedrawer_menu")}</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
