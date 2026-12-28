import {
  applyAnimations,
  getInitialAnimations,
  getSavedAnimations,
  saveAnimations,
} from "@/modules/animations";
import { getCookieConsent, setCookieConsent } from "@/modules/cookieConsent";
import { FontSize, applyFontSize, getSavedFontSize, saveFontSize } from "@/modules/fontSize";
import { Theme, applyTheme, getInitialTheme, getSavedTheme, saveTheme } from "@/modules/theme";
import { readStorage, writeStorage } from "@/utils/storage";

const resetState = (): void => {
  localStorage.clear();
  document.documentElement.classList.remove(
    Theme.Dark,
    Theme.Light,
    "font-large",
    "animations-off",
  );
};

describe("[MODULES] stored preferences", () => {
  beforeEach(resetState);

  afterEach(() => {
    vi.restoreAllMocks();
    resetState();
  });

  it("ignores invalid stored values", () => {
    localStorage.setItem("color-theme", "invalid token");
    localStorage.setItem("cookie-consent", "maybe");
    localStorage.setItem("font-size", "huge");
    localStorage.setItem("animations", "off");

    expect(getSavedTheme()).toBeNull();
    expect(getInitialTheme()).toBe(Theme.Light);
    expect(getCookieConsent()).toBeNull();
    expect(getSavedFontSize()).toBe(FontSize.Normal);
    expect(getSavedAnimations()).toBeNull();
    expect(getInitialAnimations()).toBe(true);
  });

  it("reads valid stored values", () => {
    localStorage.setItem("color-theme", Theme.Dark);
    localStorage.setItem("cookie-consent", "denied");
    localStorage.setItem("font-size", FontSize.Large);
    localStorage.setItem("animations", "false");

    expect(getSavedTheme()).toBe(Theme.Dark);
    expect(getCookieConsent()).toBe("denied");
    expect(getSavedFontSize()).toBe(FontSize.Large);
    expect(getSavedAnimations()).toBe(false);
  });

  it("applies the theme class without persisting until it is saved", () => {
    applyTheme(Theme.Dark);

    expect(document.documentElement.classList.contains(Theme.Dark)).toBe(true);
    expect(localStorage.getItem("color-theme")).toBeNull();

    applyTheme(Theme.Light);

    expect(document.documentElement.classList.contains(Theme.Dark)).toBe(false);
    expect(document.documentElement.classList.contains(Theme.Light)).toBe(true);
    expect(localStorage.getItem("color-theme")).toBeNull();

    saveTheme(Theme.Light);

    expect(localStorage.getItem("color-theme")).toBe(Theme.Light);
  });

  it("applies preference classes without persisting until they are saved", () => {
    applyAnimations(false);

    expect(document.documentElement.classList.contains("animations-off")).toBe(true);
    expect(localStorage.getItem("animations")).toBeNull();

    applyAnimations(true);

    expect(document.documentElement.classList.contains("animations-off")).toBe(false);
    expect(localStorage.getItem("animations")).toBeNull();

    applyFontSize(FontSize.Large);

    expect(document.documentElement.classList.contains("font-large")).toBe(true);
    expect(localStorage.getItem("font-size")).toBeNull();

    applyFontSize(FontSize.Normal);

    expect(document.documentElement.classList.contains("font-large")).toBe(false);
    expect(localStorage.getItem("font-size")).toBeNull();
  });

  it("degrades gracefully when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });

    expect(readStorage("color-theme")).toBeNull();
    expect(getCookieConsent()).toBeNull();
    expect(getSavedFontSize()).toBe(FontSize.Normal);
    expect(getSavedAnimations()).toBeNull();
    expect(() => writeStorage("color-theme", Theme.Dark)).not.toThrow();
    expect(() => setCookieConsent("granted")).not.toThrow();
    expect(() => saveTheme(Theme.Dark)).not.toThrow();
    expect(() => saveFontSize(FontSize.Large)).not.toThrow();
    expect(() => saveAnimations(false)).not.toThrow();
    expect(() => applyTheme(Theme.Dark)).not.toThrow();
  });
});
