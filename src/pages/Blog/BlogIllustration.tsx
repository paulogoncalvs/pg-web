import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const BlogIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={-24} />

    <g transform="rotate(-4 200 152)">
      <rect
        x="96"
        y="84"
        width="208"
        height="148"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="96"
        y="78"
        width="208"
        height="148"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <path d="M258 78h20v36l-10-6.5L258 114Z" class="fill-zinc-900 dark:fill-white" />
      <path
        d="M263 86h10"
        fill="none"
        class="stroke-white/40 dark:stroke-zinc-900/40"
        stroke-width="1.5"
        stroke-linecap="round"
      />

      <rect
        x="112"
        y="94"
        width="46"
        height="12"
        rx="6"
        class="fill-stone-100 stroke-stone-300 dark:fill-white/10 dark:stroke-white/15"
        stroke-width="1"
      />
      <circle cx="122" cy="100" r="2" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="128"
        y="97.5"
        width="22"
        height="5"
        rx="2.5"
        class="fill-stone-400/80 dark:fill-white/25"
      />

      <rect x="112" y="118" width="124" height="8" rx="4" class="fill-zinc-900 dark:fill-white" />
      <rect x="112" y="132" width="92" height="8" rx="4" class="fill-zinc-900 dark:fill-white" />

      <rect
        x="112"
        y="152"
        width="142"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="112"
        y="163"
        width="128"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="112"
        y="174"
        width="108"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />

      <rect
        x="112"
        y="198"
        width="34"
        height="12"
        rx="6"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1"
      />
      <rect
        x="151"
        y="198"
        width="44"
        height="12"
        rx="6"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1"
      />
      <rect
        x="200"
        y="198"
        width="28"
        height="12"
        rx="6"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1"
      />
    </g>

    <g class="animate-illustration-float">
      <path
        d="M108 216 88 236"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="7"
        stroke-linecap="round"
      />
      <circle
        cx="126"
        cy="198"
        r="26"
        class="fill-white stroke-zinc-900 dark:fill-zinc-900 dark:stroke-white"
        stroke-width="5"
      />
      <path
        d="M112 184c3-5 8-8 14-9"
        fill="none"
        class="stroke-stone-300 dark:stroke-white/25"
        stroke-width="2"
        stroke-linecap="round"
      />
      <rect x="113" y="187" width="26" height="6" rx="3" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="113"
        y="197"
        width="21"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/20"
      />
      <rect
        x="113"
        y="205"
        width="14"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/20"
      />
    </g>

    <Sparkle x={334} y={66} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={72} y={110} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
