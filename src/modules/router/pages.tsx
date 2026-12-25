import type { ComponentType, JSX } from "preact";

import { useContext, useState, useEffect } from "preact/hooks";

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

function usePageComponent(view: string): ComponentType | null {
  const [, setTick] = useState(0);
  const { dispatch } = useContext(StoreContext);

  useEffect(() => {
    let current = true;
    const loader = loaders[view] || loaders.NotFound;

    if (pageCache[view]) {
      return;
    }

    loader().then((mod) => {
      if (!current) {
        return;
      }

      pageCache[view] = mod.default;
      setTick((tick) => tick + 1);

      dispatch({
        type: "UPDATE",
        payload: { isNavigating: false },
      });
    });

    return () => {
      current = false;
    };
  }, [view, dispatch]);

  return pageCache[view] ?? null;
}

export const RouterPage = (url: string): JSX.Element => {
  const path = url.replace("index.html", "");
  const view = getRouteView(path);
  const Page = usePageComponent(view || "NotFound");

  if (!Page) {
    return <LoadingContent class="flex-1 justify-center" />;
  }

  const PageWithPath = Page as ComponentType<{ path?: string }>;

  return <PageWithPath path={path} />;
};
