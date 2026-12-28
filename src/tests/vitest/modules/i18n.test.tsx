import { render } from "preact";
import { act } from "preact/test-utils";

import en from "@/config/i18n/en";
import pt from "@/config/i18n/pt";
import { setTranslations, useTranslate } from "@/modules/i18n";
import { Language } from "@/modules/language";
import { StoreContext, type StoreContextState } from "@/modules/store/context";

const enStore = { lang: Language.en } as StoreContextState;
const ptStore = { lang: Language.pt } as StoreContextState;

const Probe = () => {
  const { t, l } = useTranslate();
  return <span data-lang={l}>{t("about_page_title")}</span>;
};

describe("[MODULE] i18n", () => {
  beforeAll(() => {
    setTranslations({ en, pt });
  });

  it("switches to a cached dictionary on the first render", () => {
    const container = document.createElement("div");
    document.body.appendChild(container);

    render(
      <StoreContext.Provider value={enStore}>
        <Probe />
      </StoreContext.Provider>,
      container,
    );
    expect(container.textContent).toBe("About");

    render(
      <StoreContext.Provider value={ptStore}>
        <Probe />
      </StoreContext.Provider>,
      container,
    );
    expect(container.textContent).toBe("Sobre");
    expect(container.querySelector("[data-lang]")?.getAttribute("data-lang")).toBe("pt");

    act(() => {
      render(null, container);
    });
    container.remove();
  });
});
