import { render } from "preact";
import { useContext, useEffect } from "preact/hooks";
import { act } from "preact/test-utils";

import type { StoreContextState } from "@/modules/store/context";

import { Language } from "@/modules/language";
import { StoreContext, StoreContextProvider } from "@/modules/store";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface MediaQueryController {
  emit: (matches: boolean) => void;
}

let currentState: StoreContextState | null = null;
let container: HTMLDivElement | null = null;
let originalMatchMedia: typeof window.matchMedia;
const mediaControllers = new Map<string, MediaQueryController>();

const Probe = () => {
  const state = useContext(StoreContext);

  useEffect(() => {
    currentState = state;
  }, [state]);

  return null;
};

const installMatchMediaMock = (): void => {
  originalMatchMedia = window.matchMedia;
  window.matchMedia = vi.fn((query: string) => {
    let changeHandler: ((event: MediaQueryListEvent) => void) | null = null;
    const mql = {
      addEventListener: (type: string, handler: (event: MediaQueryListEvent) => void) => {
        if (type === "change") {
          changeHandler = handler;
        }
      },
      addListener: vi.fn(),
      dispatchEvent: vi.fn(),
      matches: false,
      media: query,
      onchange: null,
      removeEventListener: (type: string, handler: (event: MediaQueryListEvent) => void) => {
        if (type === "change" && changeHandler === handler) {
          changeHandler = null;
        }
      },
      removeListener: vi.fn(),
    };

    mediaControllers.set(query, {
      emit: (matches) => changeHandler?.({ matches } as MediaQueryListEvent),
    });

    return mql as unknown as MediaQueryList;
  }) as typeof window.matchMedia;
};

const mount = async (): Promise<void> => {
  container = document.createElement("div");
  document.body.appendChild(container);

  await act(() => {
    render(
      <StoreContextProvider store={{ url: "/", lang: Language.en }}>
        <Probe />
      </StoreContextProvider>,
      container!,
    );
  });
};

describe("[MODULE] store preferences", () => {
  beforeEach(() => {
    localStorage.clear();
    currentState = null;
    mediaControllers.clear();
    installMatchMediaMock();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("lang");
  });

  afterEach(async () => {
    if (container) {
      const current = container;
      await act(() => {
        render(null, current);
      });
      current.remove();
      container = null;
    }

    window.matchMedia = originalMatchMedia;
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("lang");
  });

  it("applies initial preferences without writing them to storage", async () => {
    await mount();

    expect(currentState?.animationsEnabled).toBe(true);
    expect(localStorage.getItem("animations")).toBeNull();
    expect(localStorage.getItem("font-size")).toBeNull();
    expect(localStorage.getItem("cookie-consent")).toBeNull();
  });

  it("follows the OS motion preference when nothing is saved", async () => {
    await mount();

    await act(() => {
      mediaControllers.get(REDUCED_MOTION_QUERY)?.emit(true);
    });

    expect(currentState?.animationsEnabled).toBe(false);
    expect(document.documentElement.classList.contains("animations-off")).toBe(true);
    expect(localStorage.getItem("animations")).toBeNull();
  });

  it("keeps a saved motion preference when the OS setting changes", async () => {
    localStorage.setItem("animations", "false");
    await mount();

    await act(() => {
      mediaControllers.get(REDUCED_MOTION_QUERY)?.emit(false);
    });

    expect(currentState?.animationsEnabled).toBe(false);
    expect(document.documentElement.classList.contains("animations-off")).toBe(true);
    expect(localStorage.getItem("animations")).toBe("false");
  });
});
