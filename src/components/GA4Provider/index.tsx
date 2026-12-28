import type { FunctionalComponent } from "preact";

import { useEffect, useState } from "preact/hooks";

import { getCookieConsent } from "@/modules/cookieConsent";
import { updateConsent } from "@/modules/tracking/ga4";
import { reportWebVitalsToGA } from "@/modules/webVitals";

const GA_MEASUREMENT_ID = import.meta.env.VITE_TRACK_GA_MEASUREMENT_ID;

export const GA4Provider: FunctionalComponent = () => {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (!GA_MEASUREMENT_ID) {
      return;
    }

    let armed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = (): void => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      window.removeEventListener("scroll", activate);
      window.removeEventListener("pointerdown", activate);
      window.removeEventListener("keydown", activate);
    };

    const activate = (): void => {
      cleanup();
      if (getCookieConsent() === "granted") {
        setShouldLoad(true);
      } else {
        armed = false;
      }
    };

    const arm = (): void => {
      if (armed || getCookieConsent() !== "granted") {
        return;
      }

      armed = true;
      timer = setTimeout(activate, 5000);
      window.addEventListener("scroll", activate, { once: true, passive: true });
      window.addEventListener("pointerdown", activate, { once: true });
      window.addEventListener("keydown", activate, { once: true });
    };

    arm();
    window.addEventListener("cookie-consent-granted", arm);

    return () => {
      cleanup();
      window.removeEventListener("cookie-consent-granted", arm);
    };
  }, []);

  useEffect(() => {
    if (!shouldLoad || !GA_MEASUREMENT_ID || typeof document === "undefined") {
      return;
    }

    const script1 = document.createElement("script");
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

    const script2 = document.createElement("script");
    script2.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }); gtag('js', new Date()); gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });`;

    document.body.appendChild(script2);
    document.body.appendChild(script1);

    updateConsent(getCookieConsent() ?? "denied");
    reportWebVitalsToGA();

    return () => {
      script1.remove();
      script2.remove();
    };
  }, [shouldLoad]);

  return null;
};
