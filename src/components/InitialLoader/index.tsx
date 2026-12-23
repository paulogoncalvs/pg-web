import type { FunctionalComponent } from "preact";

import { LoadingContent } from "@/components/LoadingContent";

export const InitialLoader: FunctionalComponent = () => (
  <div
    id="initial-loader"
    class="fixed inset-0 z-[60] flex items-center justify-center overlay-surface"
  >
    <LoadingContent spinnerClass="size-8" />
  </div>
);
