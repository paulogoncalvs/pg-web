const mocks = vi.hoisted(() => ({
  onCLS: vi.fn(),
  onINP: vi.fn(),
  onFCP: vi.fn(),
  onLCP: vi.fn(),
  onTTFB: vi.fn(),
}));

vi.mock("web-vitals", () => mocks);

import { reportWebVitalsToGA } from "@/modules/webVitals";

describe("[MODULE] web vitals reporting", () => {
  afterEach(() => {
    Reflect.deleteProperty(window, "gtag");
  });

  it("waits for gtag, then registers metrics only once", async () => {
    reportWebVitalsToGA();

    expect(mocks.onCLS).not.toHaveBeenCalled();

    window.gtag = vi.fn();
    reportWebVitalsToGA();
    reportWebVitalsToGA();

    await vi.waitFor(() => {
      expect(mocks.onCLS).toHaveBeenCalledTimes(1);
    });
    expect(mocks.onINP).toHaveBeenCalledTimes(1);
    expect(mocks.onFCP).toHaveBeenCalledTimes(1);
    expect(mocks.onLCP).toHaveBeenCalledTimes(1);
    expect(mocks.onTTFB).toHaveBeenCalledTimes(1);
  });
});
