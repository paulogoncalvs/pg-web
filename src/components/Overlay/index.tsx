/* oxlint-disable jsx-a11y/prefer-tag-over-role */
import type { FunctionalComponent, JSX } from "preact";

import { useContext, useEffect } from "preact/hooks";

import { LoadingContent } from "@/components/LoadingContent";
import { StoreContext } from "@/modules/store";
import { classNames } from "@/utils/classNames";

interface OverlayProps {
  isOpen: boolean;
  onClose?: () => void;
  children?: JSX.Element;
  class?: string;
}

let openOverlayCount = 0;

const syncBodyOverlay = (): void => {
  document.body.classList.toggle("show-overlay", openOverlayCount > 0);
};

export const Overlay: FunctionalComponent<OverlayProps> = ({
  isOpen,
  onClose,
  children,
  class: classes = "",
}) => {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    openOverlayCount += 1;
    syncBodyOverlay();

    return () => {
      openOverlayCount = Math.max(0, openOverlayCount - 1);
      syncBodyOverlay();
    };
  }, [isOpen]);

  return (
    <div
      role="presentation"
      tabIndex={-1}
      class={classNames(
        "fixed inset-0 z-30 flex items-center justify-center",
        "overlay-surface",
        "transition-opacity duration-300 motion-reduce:transition-none",
        isOpen ? "opacity-100" : "pointer-events-none opacity-0",
        classes,
      )}
      onClick={onClose}
    >
      {children}
    </div>
  );
};

export const OverlayWithStore: FunctionalComponent = () => {
  const { isSideDrawerOpen, isNavigating, dispatch } = useContext(StoreContext);

  const closeDrawer = () => {
    if (isNavigating) {
      return;
    }
    dispatch({ type: "SET_SIDE_DRAWER", payload: { isSideDrawerOpen: false } });
  };

  return (
    <Overlay isOpen={Boolean(isSideDrawerOpen || isNavigating)} onClose={closeDrawer}>
      {isNavigating ? <LoadingContent spinnerClass="size-8" /> : undefined}
    </Overlay>
  );
};
