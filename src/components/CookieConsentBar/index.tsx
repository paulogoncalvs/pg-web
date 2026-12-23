import type { FunctionalComponent } from "preact";

import { useCallback, useContext, useEffect, useState } from "preact/hooks";

import { Banner } from "@/components/Banner";
import { Button } from "@/components/Button";
import { getCookieConsent, setCookieConsent } from "@/modules/cookieConsent";
import { useTranslate } from "@/modules/i18n";
import { StoreContext } from "@/modules/store";

const GA_MEASUREMENT_ID = import.meta.env.VITE_TRACK_GA_MEASUREMENT_ID;

export const CookieConsentBar: FunctionalComponent = () => {
  const { t } = useTranslate();
  // Render on the server so the consent prompt paints with the first HTML.
  // The inline boot script hides it before paint when consent is already stored.
  const [showConsent, setShowConsent] = useState(true);
  const { cookiesEnabled, dispatch } = useContext(StoreContext);

  useEffect(() => {
    setShowConsent(!getCookieConsent());
  }, []);

  useEffect(() => {
    setShowConsent(!getCookieConsent());
  }, [cookiesEnabled]);

  const handleAccept = useCallback(() => {
    setCookieConsent("granted");
    dispatch({ type: "SET_COOKIES", payload: { cookiesEnabled: true } });
    setShowConsent(false);
  }, [dispatch]);

  const handleReject = useCallback(() => {
    setCookieConsent("denied");
    dispatch({ type: "SET_COOKIES", payload: { cookiesEnabled: false } });
    setShowConsent(false);
  }, [dispatch]);

  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <Banner isVisible={showConsent} variant="neutral" fixed={false} class="cookie-consent-bar">
      <div class="flex flex-col items-center justify-between gap-2 text-xs sm:flex-row">
        <p class="text-center sm:text-left">{t("footer_cookie_consent")}</p>
        <div class="flex gap-2">
          <Button type="button" onClick={handleReject} class="interactive interactive-sm">
            {t("footer_cookie_reject")}
          </Button>
          <Button type="button" onClick={handleAccept} class="button-primary interactive-sm">
            {t("footer_cookie_accept")}
          </Button>
        </div>
      </div>
    </Banner>
  );
};
