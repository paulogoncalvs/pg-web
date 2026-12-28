import { getRecaptchaToken } from "@/components/Form/recaptchaService";

type Grecaptcha = NonNullable<Window["grecaptcha"]>;

const setGrecaptcha = (overrides: Partial<Grecaptcha> = {}): void => {
  window.grecaptcha = {
    ready: (callback) => callback(),
    execute: () => Promise.resolve("test-token"),
    render: () => "test-widget",
    reset: () => undefined,
    ...overrides,
  };
};

describe("[COMPONENT] reCAPTCHA service", () => {
  beforeEach(() => {
    setGrecaptcha();
  });

  afterEach(() => {
    Reflect.deleteProperty(window, "grecaptcha");
    vi.restoreAllMocks();
  });

  it("resolves the token returned by execute", async () => {
    await expect(getRecaptchaToken("site-key", "contact")).resolves.toBe("test-token");
  });

  it("rejects instead of hanging when execute throws synchronously", async () => {
    setGrecaptcha({
      execute: () => {
        throw new Error("execute failed");
      },
    });

    await expect(getRecaptchaToken("site-key", "contact")).rejects.toThrow("execute failed");
  });

  it("resolves a non-promise execute result", async () => {
    setGrecaptcha({
      execute: () => "sync-token" as unknown as Promise<string>,
    });

    await expect(getRecaptchaToken("site-key", "contact")).resolves.toBe("sync-token");
  });

  it("rejects when grecaptcha disappears before the ready callback runs", async () => {
    setGrecaptcha({
      ready: (callback) => {
        Reflect.deleteProperty(window, "grecaptcha");
        callback();
      },
    });

    await expect(getRecaptchaToken("site-key", "contact")).rejects.toThrow(
      "reCAPTCHA not available",
    );
  });
});
