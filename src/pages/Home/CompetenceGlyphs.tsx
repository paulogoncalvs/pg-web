import type { FunctionalComponent } from "preact";

const GlyphStage: FunctionalComponent = () => (
  <rect
    x="1"
    y="1"
    width="30"
    height="30"
    rx="9"
    class="fill-stone-50/80 stroke-stone-200 dark:fill-white/5 dark:stroke-white/10"
    stroke-width="1.25"
  />
);

const glyphProps = {
  "aria-hidden": "true",
  focusable: "false",
  viewBox: "0 0 32 32",
  class: "size-8 shrink-0",
} as const;

export const AiGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <path
      d="M14 9c1.5 5.5 2.5 6.5 8 8-5.5 1.5-6.5 2.5-8 8-1.5-5.5-2.5-6.5-8-8 5.5-1.5 6.5-2.5 8-8Z"
      class="fill-zinc-900 dark:fill-white"
    />
    <path
      d="M23 6c.6 2.2 1.1 2.7 3.3 3.3-2.2.6-2.7 1.1-3.3 3.3-.6-2.2-1.1-2.7-3.3-3.3 2.2-.6 2.7-1.1 3.3-3.3Z"
      class="fill-stone-400 dark:fill-white/35"
    />
  </svg>
);

export const ArchitectureGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <path
      d="M16 14v4M9 18v-2h14v2"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/30"
      stroke-width="1.25"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <rect x="12" y="6" width="8" height="8" rx="2.5" class="fill-zinc-900 dark:fill-white" />
    <rect
      x="5"
      y="18"
      width="8"
      height="8"
      rx="2.5"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <rect
      x="19"
      y="18"
      width="8"
      height="8"
      rx="2.5"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1.25"
    />
  </svg>
);

export const ReactGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <ellipse
      cx="16"
      cy="16"
      rx="9.5"
      ry="4.2"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/30"
      stroke-width="1.25"
    />
    <ellipse
      cx="16"
      cy="16"
      rx="9.5"
      ry="4.2"
      transform="rotate(60 16 16)"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/30"
      stroke-width="1.25"
    />
    <ellipse
      cx="16"
      cy="16"
      rx="9.5"
      ry="4.2"
      transform="rotate(120 16 16)"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/30"
      stroke-width="1.25"
    />
    <circle cx="16" cy="16" r="3" class="fill-zinc-900 dark:fill-white" />
  </svg>
);

export const PlatformGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <rect x="7" y="7" width="18" height="5" rx="2" class="fill-zinc-900 dark:fill-white" />
    <circle cx="10" cy="9.5" r="1" class="fill-white dark:fill-zinc-900" />
    <rect x="7" y="13.5" width="18" height="5" rx="2" class="fill-stone-200 dark:fill-white/15" />
    <circle cx="10" cy="16" r="1" class="fill-stone-400 dark:fill-white/35" />
    <rect
      x="7"
      y="20"
      width="18"
      height="5"
      rx="2"
      class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/20"
      stroke-width="1"
    />
    <circle cx="10" cy="22.5" r="1" class="fill-stone-400 dark:fill-white/35" />
  </svg>
);

export const AccessibilityGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <circle
      cx="16"
      cy="16"
      r="8.5"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <path d="M16 7.5a8.5 8.5 0 0 1 0 17Z" class="fill-zinc-900 dark:fill-white" />
  </svg>
);

export const PerformanceGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <path d="M18 5.5 9 17.5h5.5L13 26.5l9.5-12.5H17l1-8.5Z" class="fill-zinc-900 dark:fill-white" />
  </svg>
);

export const FullstackGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <path
      d="M8.5 10v12c0 1.9 3.4 3.5 7.5 3.5s7.5-1.6 7.5-3.5V10"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/35"
      stroke-width="1.25"
    />
    <path
      d="M8.5 16c0 1.9 3.4 3.5 7.5 3.5s7.5-1.6 7.5-3.5"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/35"
      stroke-width="1.25"
    />
    <ellipse cx="16" cy="10" rx="7.5" ry="3.5" class="fill-zinc-900 dark:fill-white" />
  </svg>
);

export const TestingGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <rect
      x="8"
      y="8.5"
      width="16"
      height="17"
      rx="4"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <rect x="11.5" y="6" width="9" height="4.5" rx="2.25" class="fill-zinc-900 dark:fill-white" />
    <path
      d="m12 17 2.8 2.8 5.2-5.8"
      fill="none"
      class="stroke-zinc-900 dark:stroke-white"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

export const DevopsGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <rect
      x="6.5"
      y="8.5"
      width="19"
      height="15"
      rx="4"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <path
      d="m10.5 12.5 3.5 3-3.5 3"
      fill="none"
      class="stroke-zinc-900 dark:stroke-white"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <rect
      x="15.5"
      y="17"
      width="5"
      height="1.75"
      rx="0.875"
      class="fill-stone-400 dark:fill-white/35"
    />
  </svg>
);

export const ObservabilityGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <rect
      x="6.5"
      y="8"
      width="19"
      height="13"
      rx="3.5"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <path
      d="M9 15h3l1.5-3.5 2.5 6 1.5-3.5h3"
      fill="none"
      class="stroke-zinc-900 dark:stroke-white"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <path
      d="M16 21v3.5M12.5 24.5h7"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/35"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  </svg>
);

export const EcommerceGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <g transform="translate(2 2)">
      <path
        d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"
        class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
        stroke-width="1.25"
        stroke-linejoin="round"
      />
      <circle cx="7.5" cy="7.5" r="1.5" class="fill-zinc-900 dark:fill-white" />
    </g>
  </svg>
);

export const LeadershipGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <circle
      cx="16"
      cy="16"
      r="8.5"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <path d="m20.3 11.7-2.4 6.2-6.2 2.4 2.4-6.2 6.2-2.4Z" class="fill-zinc-900 dark:fill-white" />
    <circle cx="16" cy="16" r="1" class="fill-white dark:fill-zinc-900" />
  </svg>
);

export const HistoryGlyph: FunctionalComponent = () => (
  <svg {...glyphProps}>
    <GlyphStage />
    <circle
      cx="16"
      cy="16"
      r="8.5"
      class="fill-white stroke-stone-300 dark:fill-white/5 dark:stroke-white/20"
      stroke-width="1.25"
    />
    <path
      d="M16 10.5V16l3.5 2"
      fill="none"
      class="stroke-zinc-900 dark:stroke-white"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);
