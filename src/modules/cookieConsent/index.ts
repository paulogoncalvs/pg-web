import { readStorage, writeStorage } from "@/utils/storage";

const COOKIE_CONSENT_KEY = "cookie-consent";

export type CookieConsent = "granted" | "denied" | null;

export const getCookieConsent = (): CookieConsent => {
  const value = readStorage(COOKIE_CONSENT_KEY);
  return value === "granted" || value === "denied" ? value : null;
};

export const setCookieConsent = (consent: "granted" | "denied"): void => {
  writeStorage(COOKIE_CONSENT_KEY, consent);
};
