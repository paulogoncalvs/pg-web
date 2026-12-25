import type { FunctionalComponent, JSX } from "preact";

import { useRef } from "preact/hooks";
import { Route, Router } from "wouter-preact";
import { memoryLocation } from "wouter-preact/memory-location";

import { BannerStack } from "@/components/BannerStack";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Footer } from "@/components/Footer";
import { GA4Provider } from "@/components/GA4Provider";
import { Header } from "@/components/Header";
import { HeadUpdater } from "@/components/HeadUpdater";
import { InitialLoader } from "@/components/InitialLoader";
import { OverlayWithStore } from "@/components/Overlay";
import { ScrollToTop } from "@/components/ScrollToTop";
import { SideDrawer } from "@/components/SideDrawer";
import { SkipLink } from "@/components/SkipLink";
import { RouterOnChange } from "@/modules/router";
import { PageTransition } from "@/modules/router/PageTransition";
import { StoreContextProvider } from "@/modules/store";

const DEFAULT_STORE: PageStore = {};

interface AppProps {
  store?: PageStore;
  routerPage?: (url: string) => JSX.Element;
}

export const App: FunctionalComponent<AppProps> = ({
  store = DEFAULT_STORE,
  routerPage,
}): JSX.Element => {
  const mainRef = useRef<HTMLElement>(null);
  const routerHook =
    typeof window === "undefined" && store.url
      ? memoryLocation({ path: store.url, static: true }).hook
      : undefined;

  return (
    <StoreContextProvider store={store}>
      <SkipLink />
      <Router hook={routerHook} ssrPath={store.url}>
        <HeadUpdater />
        <RouterOnChange />
        <div class="flex min-h-screen flex-col">
          <Header />
          <SideDrawer />
          <ErrorBoundary>
            <main
              id="main-content"
              ref={mainRef}
              tabIndex={-1}
              class="@container flex flex-1 flex-col px-6 text-center outline-none"
            >
              {routerPage ? (
                <Route path="*">
                  {(params): JSX.Element => {
                    const path = params["*"] ? `/${params["*"]}` : "/";
                    return <PageTransition mainRef={mainRef} path={path} render={routerPage} />;
                  }}
                </Route>
              ) : null}
            </main>
          </ErrorBoundary>
          <Footer />
        </div>
      </Router>
      <ScrollToTop />
      <GA4Provider />
      <OverlayWithStore />
      <InitialLoader />
      <BannerStack />
    </StoreContextProvider>
  );
};
