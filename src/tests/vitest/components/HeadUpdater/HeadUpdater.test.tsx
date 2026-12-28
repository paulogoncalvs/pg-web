import { render } from "preact";
import { act } from "preact/test-utils";

import { HeadUpdater } from "@/components/HeadUpdater";
import { Language } from "@/modules/language";
import { StoreContext, type StoreContextState } from "@/modules/store/context";

vi.mock("@/modules/router", () => ({
  useRouterLocation: () => ["/about/", vi.fn()],
}));

const ptStore = { lang: Language.pt, dispatch: vi.fn() } as unknown as StoreContextState;

const clearManagedHead = (): void => {
  document
    .querySelectorAll(
      "meta[data-global-meta], meta[data-route-meta], link[data-route-link], script[data-route-schema]",
    )
    .forEach((element) => element.remove());
};

describe("[COMPONENT] HeadUpdater", () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    clearManagedHead();
    document.title = "Initial";
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(async () => {
    await act(() => {
      render(null, container);
    });
    container.remove();
    clearManagedHead();
    document.title = "";
  });

  it("derives route metadata from the URL instead of a stale store language", async () => {
    await act(() => {
      render(
        <StoreContext.Provider value={ptStore}>
          <HeadUpdater />
        </StoreContext.Provider>,
        container,
      );
    });

    expect(document.title).toBe("About - Paulo Gonçalves");
    expect(document.querySelector('meta[property="og:locale"]')?.getAttribute("content")).toBe(
      "en_US",
    );
    expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toContain(
      "About Paulo Gonçalves",
    );

    const schema = document.querySelector('script[type="application/ld+json"]')?.textContent ?? "";
    expect(schema).toContain('"@type":"ProfilePage"');
    expect(schema).toContain('"inLanguage":"en"');
    expect(schema).not.toContain('"inLanguage":"pt-PT"');
  });
});
