import type { ComponentChildren, CSSProperties, FunctionalComponent, JSX } from "preact";

import { useContext, useEffect, useMemo, useRef, useState } from "preact/hooks";

import { useOnIntersect } from "@/hooks/useOnIntersect";
import { PageRevealContext } from "@/modules/router/pageReveal";
import { classNames } from "@/utils/classNames";

type Direction = "up" | "down";

interface ScrollRevealProps {
  /** Seconds to wait before the reveal starts. */
  delay?: number;
  direction?: Direction;
  class?: string;
  as?: JSX.ElementType;
  children: ComponentChildren;
  forceVisible?: boolean;
  lang?: string;
}

interface RevealState {
  visible: boolean;
  staggerIndex: number;
}

const STAGGER_STEP = 0.04;
const MAX_STAGGER_STEPS = 16;

const animations: Record<Direction, string> = {
  up: "animate-fade-in-up",
  down: "animate-fade-in-down",
};

export const ScrollReveal: FunctionalComponent<ScrollRevealProps> = ({
  delay = 0,
  direction = "down",
  class: classes,
  as: Component = "div",
  children,
  forceVisible = false,
  lang,
}) => {
  const ref = useRef<HTMLElement>(null);
  const revealsReady = useContext(PageRevealContext);

  const [reveal, setReveal] = useState<RevealState>(() => ({
    visible: forceVisible,
    staggerIndex: 0,
  }));

  useOnIntersect(
    ref,
    (staggerIndex) => {
      setReveal({ visible: true, staggerIndex });
    },
    revealsReady && !reveal.visible,
  );

  useEffect(() => {
    if (forceVisible) {
      setReveal((current) => (current.visible ? current : { ...current, visible: true }));
    }
  }, [forceVisible]);

  const style = useMemo(
    () =>
      ({
        "--delay": `${Math.round(
          (Math.max(0, delay) + Math.min(reveal.staggerIndex, MAX_STAGGER_STEPS) * STAGGER_STEP) *
            1000,
        )}ms`,
      }) as CSSProperties,
    [delay, reveal.staggerIndex],
  );

  return (
    <Component
      ref={ref}
      class={classNames("animate-base op-low", reveal.visible && animations[direction], classes)}
      lang={lang}
      style={style}
    >
      {children}
    </Component>
  );
};
