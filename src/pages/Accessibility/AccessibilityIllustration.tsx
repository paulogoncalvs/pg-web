import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const AccessibilityIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={-110} />

    <g transform="rotate(2.5 200 152)">
      <rect
        x="84"
        y="88"
        width="224"
        height="142"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="84"
        y="82"
        width="224"
        height="142"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <circle cx="100" cy="96" r="2.75" class="fill-zinc-900 dark:fill-white" />
      <circle cx="110" cy="96" r="2.75" class="fill-stone-300 dark:fill-white/20" />
      <circle cx="120" cy="96" r="2.75" class="fill-stone-300 dark:fill-white/20" />
      <path
        d="M100 106h192"
        fill="none"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.25"
      />

      <rect
        x="100"
        y="118"
        width="46"
        height="30"
        rx="8"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1.25"
      />
      <text
        x="123"
        y="139.5"
        text-anchor="middle"
        class="fill-zinc-900 text-[15px] font-bold dark:fill-white"
      >
        Aa
      </text>

      <rect x="158" y="120" width="88" height="7" rx="3.5" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="158"
        y="134"
        width="104"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="158"
        y="145"
        width="80"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />

      <rect
        x="94"
        y="168"
        width="108"
        height="38"
        rx="19"
        fill="none"
        class="stroke-stone-400 dark:stroke-white/35"
        stroke-width="1.5"
        stroke-dasharray="3 4"
      />
      <rect x="100" y="174" width="96" height="26" rx="13" class="fill-zinc-900 dark:fill-white" />
      <circle cx="112" cy="187" r="2.5" class="fill-white dark:fill-zinc-900" />
      <rect
        x="120"
        y="184.5"
        width="46"
        height="5"
        rx="2.5"
        class="fill-white dark:fill-zinc-900"
      />

      <rect
        x="216"
        y="172"
        width="76"
        height="30"
        rx="8"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1.25"
      />
      <path
        d="M237 187h28m-7-6 7 6-7 6"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="2.25"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M271 181v12"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="2.25"
        stroke-linecap="round"
      />
    </g>

    <g class="animate-illustration-float">
      <circle cx="300" cy="92" r="24" class="fill-zinc-900 dark:fill-white" />
      <circle cx="300" cy="84" r="4" class="fill-white dark:fill-zinc-900" />
      <path
        d="M300 89v10M288 92h24M300 99l-7 10M300 99l7 10"
        fill="none"
        class="stroke-white dark:stroke-zinc-900"
        stroke-width="2.6"
        stroke-linecap="round"
      />
    </g>

    <Sparkle x={338} y={136} scale={0.85} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={68} y={72} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
