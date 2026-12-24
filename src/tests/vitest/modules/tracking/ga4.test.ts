import { trackEvent, trackPageView, updateConsent } from "@/modules/tracking/ga4";

describe("[MODULE] GA4 tracking", () => {
  beforeEach(() => {
    window.gtag = vi.fn();
    localStorage.clear();
  });

  afterEach(() => {
    Reflect.deleteProperty(window, "gtag");
    localStorage.clear();
  });

  it("does not track without consent", () => {
    trackPageView();
    trackEvent("test_event");

    expect(window.gtag).not.toHaveBeenCalled();
  });

  it("does not track when consent is denied", () => {
    localStorage.setItem("cookie-consent", "denied");

    trackPageView();
    trackEvent("test_event", { source: "test" });

    expect(window.gtag).not.toHaveBeenCalled();
  });

  it("tracks page views and events when consent is granted", () => {
    localStorage.setItem("cookie-consent", "granted");

    trackPageView();
    trackEvent("test_event", { source: "test" });

    expect(window.gtag).toHaveBeenNthCalledWith(
      1,
      "event",
      "page_view",
      expect.objectContaining({
        page_path: window.location.pathname,
        page_location: window.location.href,
      }),
    );
    expect(window.gtag).toHaveBeenNthCalledWith(2, "event", "test_event", { source: "test" });
  });

  it("updates all consent signals", () => {
    localStorage.setItem("cookie-consent", "granted");
    updateConsent("granted");

    expect(window.gtag).toHaveBeenNthCalledWith(1, "consent", "update", {
      ad_storage: "granted",
      analytics_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
    });

    localStorage.setItem("cookie-consent", "denied");
    updateConsent("denied");

    expect(window.gtag).toHaveBeenNthCalledWith(3, "consent", "update", {
      ad_storage: "denied",
      analytics_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
  });
});
