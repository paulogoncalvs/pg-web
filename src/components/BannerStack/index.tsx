import type { FunctionalComponent } from "preact";

import { useContext, useEffect, useRef, useState } from "preact/hooks";

import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { CookieConsentBar } from "@/components/CookieConsentBar";
import { useTranslate } from "@/modules/i18n";
import { PWA_APPLY_UPDATE_EVENT, PWA_NEED_REFRESH_EVENT } from "@/modules/pwa";
import { StoreContext } from "@/modules/store";

const OfflineBanner: FunctionalComponent = () => {
  const { isOffline } = useContext(StoreContext);
  const { t } = useTranslate();

  return (
    <Banner isVisible={Boolean(isOffline)} variant="warning" fixed={false}>
      {t("banner_offline_message")}
    </Banner>
  );
};

const PwaUpdateBanner: FunctionalComponent = () => {
  const { t } = useTranslate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const show = () => setIsVisible(true);

    window.addEventListener(PWA_NEED_REFRESH_EVENT, show);

    return () => window.removeEventListener(PWA_NEED_REFRESH_EVENT, show);
  }, []);

  return (
    <Banner isVisible={isVisible} variant="info" fixed={false}>
      <span class="flex flex-wrap items-center justify-center gap-3">
        <span>{t("pwa_update_message")}</span>
        <span class="flex items-center gap-2">
          <Button
            class="button-primary interactive-sm"
            onClick={() => window.dispatchEvent(new Event(PWA_APPLY_UPDATE_EVENT))}
          >
            {t("pwa_update_reload")}
          </Button>
          <Button class="interactive interactive-sm" onClick={() => setIsVisible(false)}>
            {t("pwa_update_later")}
          </Button>
        </span>
      </span>
    </Banner>
  );
};

export const BannerStack: FunctionalComponent = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        document.documentElement.style.setProperty(
          "--banner-stack-height",
          `${Math.round(entry.contentRect.height)}px`,
        );
      }
    });

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} class="fixed inset-x-0 bottom-0 z-50 flex flex-col">
      <PwaUpdateBanner />
      <OfflineBanner />
      <CookieConsentBar />
    </div>
  );
};
