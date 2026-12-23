import { render } from "preact";
import { act } from "preact/test-utils";

import { GA4Provider } from "@/components/GA4Provider";

const getExternalScript = (): HTMLScriptElement | null =>
  document.querySelector<HTMLScriptElement>('script[src*="googletagmanager.com/gtag/js"]');

const getInlineScript = (): HTMLScriptElement | null =>
  Array.from(document.querySelectorAll("script")).find((script) =>
    script.textContent?.includes("gtag('config'"),
  ) ?? null;

let container: HTMLDivElement | null = null;

const mount = async (): Promise<HTMLDivElement> => {
  const next = document.createElement("div");
  container = next;
  document.body.appendChild(next);

  await act(() => {
    render(<GA4Provider />, next);
  });

  return next;
};

describe("[COMPONENT] GA4Provider", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(async () => {
    const current = container;

    if (current) {
      await act(() => {
        render(null, current);
      });
      current.remove();
      container = null;
    }

    vi.useRealTimers();
    localStorage.clear();
    Reflect.deleteProperty(window, "gtag");
    Reflect.deleteProperty(window, "dataLayer");
  });

  it("does not load GA before consent or after user interaction", async () => {
    await mount();

    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("pointerdown"));
    window.dispatchEvent(new Event("keydown"));
    await act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(getExternalScript()).toBeNull();
    expect(getInlineScript()).toBeNull();
  });

  it("does not load GA when consent is denied", async () => {
    localStorage.setItem("cookie-consent", "denied");
    await mount();

    await act(() => {
      window.dispatchEvent(new Event("cookie-consent-granted"));
      vi.advanceTimersByTime(5000);
    });

    expect(getExternalScript()).toBeNull();
  });

  it("loads GA and sets default consent when previously granted", async () => {
    localStorage.setItem("cookie-consent", "granted");
    await mount();

    await act(() => {
      vi.advanceTimersByTime(5000);
    });

    const inlineScript = getInlineScript();
    const text = inlineScript?.textContent ?? "";

    expect(getExternalScript()).not.toBeNull();
    expect(text).toContain("gtag('consent', 'default'");
    expect(text).toContain("analytics_storage: 'denied'");
    expect(text.indexOf("gtag('consent', 'default'")).toBeLessThan(text.indexOf("gtag('config'"));
  });

  it("loads GA only after explicit consent", async () => {
    await mount();

    await act(() => {
      window.dispatchEvent(new Event("cookie-consent-granted"));
      vi.advanceTimersByTime(5000);
    });
    expect(getExternalScript()).toBeNull();

    localStorage.setItem("cookie-consent", "granted");
    await act(() => {
      window.dispatchEvent(new Event("cookie-consent-granted"));
      vi.advanceTimersByTime(5000);
    });

    expect(getExternalScript()).not.toBeNull();
  });

  it("loads GA on interaction after consent", async () => {
    localStorage.setItem("cookie-consent", "granted");
    await mount();

    await act(() => {
      window.dispatchEvent(new Event("pointerdown"));
    });

    expect(getExternalScript()).not.toBeNull();
  });
});
