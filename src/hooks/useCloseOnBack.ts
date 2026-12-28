import { useEffect, useRef } from "preact/hooks";

const KEY_PREFIX = "__closeOnBack_";
let counter = 0;

const getKey = (): string => `${KEY_PREFIX}${++counter}`;

export const useCloseOnBack = (isOpen: boolean, onClose: () => void): void => {
  const keyRef = useRef(getKey());
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const key = keyRef.current;
    window.history.pushState({ [key]: true }, "");

    let closedByPopstate = false;
    const onPopState = () => {
      closedByPopstate = true;
      onCloseRef.current();
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);

      if (!closedByPopstate && window.history.state?.[key]) {
        window.history.back();
      }
    };
  }, [isOpen]);
};
