import { readStorage, writeStorage } from "@/utils/storage";

export enum FontSize {
  Normal = "normal",
  Large = "large",
}

const FONT_SIZE_KEY = "font-size";

export const getSavedFontSize = (): FontSize =>
  readStorage(FONT_SIZE_KEY) === FontSize.Large ? FontSize.Large : FontSize.Normal;

export const saveFontSize = (fontSize: FontSize): void => {
  writeStorage(FONT_SIZE_KEY, fontSize);
};

export const applyFontSize = (fontSize: FontSize): void => {
  if (typeof window === "undefined") {
    return;
  }
  document.documentElement.classList.toggle("font-large", fontSize === FontSize.Large);
};
