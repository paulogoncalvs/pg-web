import type { ComponentType, JSX } from "preact";

import { useContext, useState, useEffect } from "preact/hooks";

import { ErrorContent } from "@/components/ErrorBoundary";
import { LoadingContent } from "@/components/LoadingContent";
import { getRouteView } from "@/config/routes";
import { StoreContext } from "@/modules/store/context";

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  Home: () => import("@/pages/Home"),
  About: () => import("@/pages/About"),
  Blog: () => import("@/pages/Blog"),
  BlogPost: () => import("@/pages/Blog"),
  Contact: () => import("@/pages/Contact"),
  Privacy: () => import("@/pages/Privacy"),
  Accessibility: () => import("@/pages/Accessibility"),
  NotFound: () => import("@/pages/NotFound"),
  Offline: () => import("@/pages/Offline"),
};

export const pageCache: Record<string, ComponentType | undefined> = {};

export const preloadPage = async (view: string): Promise<void> => {
  const loader = loaders[view];
  if (loader) {
    const mod = await loader();
    pageCache[view] = mod.default;
  }
};

interface PageState {
  view: string;
  failed: boolean;
}

function usePageComponent(view: string): { Page: ComponentType | null; failed: boolean } {
  const [, setTick] = useState(0);
  const [state, setState] = useState<PageState>(() => ({ view, failed: false }));
  const { dispatch } = useContext(StoreContext);

  useEffect(() => {
    let current = true;
    const loader = loaders[view] || loaders.NotFound;

    if (pageCache[view]) {
      return;
    }

    setState((prev) => (prev.view === view && !prev.failed ? prev : { view, failed: false }));

    loader()
      .then((mod) => {
        if (!current) {
          return;
        }

        pageCache[view] = mod.default;
        setState({ view, failed: false });
        setTick((tick) => tick + 1);

        dispatch({
          type: "UPDATE",
          payload: { isNavigating: false },
        });
      })
      .catch(() => {
        if (!current) {
          return;
        }

        setState({ view, failed: true });
        dispatch({
          type: "UPDATE",
          payload: { isNavigating: false },
        });
      });

    return () => {
      current = false;
    };
  }, [view, dispatch]);

  const Page = pageCache[view] ?? null;
  const failed = !Page && state.view === view && state.failed;
  return { Page, failed };
}

export const RouterPage = (url: string): JSX.Element => {
  const path = url.replace("index.html", "");
  const view = getRouteView(path);
  const { Page, failed } = usePageComponent(view || "NotFound");

  if (failed) {
    return <ErrorContent />;
  }

  if (!Page) {
    return <LoadingContent class="flex-1 justify-center" />;
  }

  const PageWithPath = Page as ComponentType<{ path?: string }>;

  return <PageWithPath path={path} />;
};
