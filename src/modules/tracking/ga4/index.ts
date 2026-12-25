import { type CookieConsent, getCookieConsent } from "@/modules/cookieConsent";

const GA_MEASUREMENT_ID = import.meta.env.VITE_TRACK_GA_MEASUREMENT_ID;

const hasAnalyticsConsent = (): boolean => getCookieConsent() === "granted";

export const getGtag = (): ((...args: unknown[]) => void) | null => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return null;
  }
  return window.gtag;
};

/**
 * Manually track page views (SPA-safe)
 */
export const trackPageView = (data?: Record<string, unknown>): void => {
  const gtag = getGtag();
  if (!gtag || !GA_MEASUREMENT_ID || !hasAnalyticsConsent()) {
    return;
  }

  gtag("event", "page_view", {
    page_location: window.location.href,
    page_path: window.location.pathname,
    send_to: GA_MEASUREMENT_ID,
    ...data,
  });
};

/**
 * Track custom events
 */
export const trackEvent = (name: string, params?: Record<string, unknown>): void => {
  const gtag = getGtag();
  if (!gtag || !hasAnalyticsConsent()) {
    return;
  }

  gtag("event", name, params);
};

export const trackLinkClick = (linkLocation: string, linkName: string): void => {
  trackEvent("link_click", {
    link_location: linkLocation,
    link_name: linkName,
  });
};

/**
 * Update user consent (call when user accepts/rejects cookies)
 */
export const updateConsent = (consent: CookieConsent): void => {
  const gtag = getGtag();
  if (!gtag) {
    return;
  }

  const granted = consent === "granted";

  gtag("consent", "update", {
    ad_storage: granted ? "granted" : "denied",
    analytics_storage: granted ? "granted" : "denied",
    ad_user_data: granted ? "granted" : "denied",
    ad_personalization: granted ? "granted" : "denied",
  });

  // Fire pageview immediately after consent granted
  if (granted) {
    trackPageView();
  }
};
