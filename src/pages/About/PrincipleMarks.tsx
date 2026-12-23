import type { FunctionalComponent } from "preact";

const MarkStage: FunctionalComponent = () => (
  <rect
    x="1.5"
    y="1.5"
    width="37"
    height="37"
    rx="11"
    class="fill-stone-50/80 stroke-stone-200 dark:fill-white/5 dark:stroke-white/10"
    stroke-width="1.25"
  />
);

export const ConstraintPrincipleMark: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" class="size-10 shrink-0">
    <MarkStage />
    <path
      d="M15 10.5h-4.5V15M25 10.5h4.5V15M15 29.5h-4.5V25M25 29.5h4.5V25"
      fill="none"
      class="stroke-stone-400/80 dark:stroke-white/30"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <rect x="15.5" y="15.5" width="9" height="9" rx="2.5" class="fill-zinc-900 dark:fill-white" />
  </svg>
);

export const PredictablePrincipleMark: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" class="size-10 shrink-0">
    <MarkStage />
    <rect x="11" y="11" width="8" height="8" rx="2.5" class="fill-zinc-900 dark:fill-white" />
    <rect
      x="21"
      y="11"
      width="8"
      height="8"
      rx="2.5"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <rect
      x="11"
      y="21"
      width="8"
      height="8"
      rx="2.5"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <rect
      x="21"
      y="21"
      width="8"
      height="8"
      rx="2.5"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1.25"
    />
  </svg>
);

export const MeasurePrincipleMark: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" class="size-10 shrink-0">
    <MarkStage />
    <path
      d="M11 29.5h18"
      fill="none"
      class="stroke-stone-400/80 dark:stroke-white/30"
      stroke-width="1.5"
      stroke-linecap="round"
    />
    <rect
      x="13.5"
      y="22"
      width="3.5"
      height="6"
      rx="1.75"
      class="fill-stone-400 dark:fill-white/35"
    />
    <rect
      x="18.25"
      y="15"
      width="3.5"
      height="13"
      rx="1.75"
      class="fill-zinc-900 dark:fill-white"
    />
    <rect
      x="23"
      y="19"
      width="3.5"
      height="9"
      rx="1.75"
      class="fill-stone-400 dark:fill-white/35"
    />
  </svg>
);

export const DocumentedPrincipleMark: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 40 40" class="size-10 shrink-0">
    <MarkStage />
    <rect
      x="11.5"
      y="9"
      width="15"
      height="21"
      rx="4"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <rect x="15" y="13.5" width="8" height="2" rx="1" class="fill-zinc-900 dark:fill-white" />
    <rect x="15" y="18" width="6" height="2" rx="1" class="fill-stone-300 dark:fill-white/20" />
    <rect x="15" y="22.5" width="5" height="2" rx="1" class="fill-stone-300 dark:fill-white/20" />
    <circle cx="26.5" cy="27" r="5.25" class="fill-zinc-900 dark:fill-white" />
    <path
      d="m24.2 27.2 1.7 1.7 3-3.4"
      fill="none"
      class="stroke-white dark:stroke-zinc-900"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);
