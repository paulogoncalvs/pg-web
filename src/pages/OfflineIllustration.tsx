import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const OfflineIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={112} />

    <g transform="rotate(-3 200 152)">
      <rect
        x="88"
        y="90"
        width="224"
        height="140"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="88"
        y="84"
        width="224"
        height="140"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <path
        d="M104 191h26"
        fill="none"
        class="stroke-stone-400 dark:stroke-white/30"
        stroke-width="3"
        stroke-linecap="round"
      />
      <rect x="130" y="181" width="28" height="20" rx="6" class="fill-zinc-900 dark:fill-white" />
      <path
        d="M158 187h9M158 195h9"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="3.4"
        stroke-linecap="round"
      />

      <path
        d="M172 187h19M172 195h19"
        fill="none"
        class="stroke-stone-300 dark:stroke-white/20"
        stroke-width="2"
        stroke-linecap="round"
        stroke-dasharray="0.5 5"
      />

      <rect
        x="196"
        y="181"
        width="26"
        height="20"
        rx="6"
        class="fill-stone-50 stroke-zinc-900 dark:fill-zinc-900 dark:stroke-white"
        stroke-width="2.25"
      />
      <circle cx="204" cy="187" r="2" class="fill-zinc-900 dark:fill-white" />
      <circle cx="204" cy="195" r="2" class="fill-zinc-900 dark:fill-white" />
      <path
        d="M222 191h72"
        fill="none"
        class="stroke-stone-400 dark:stroke-white/30"
        stroke-width="3"
        stroke-linecap="round"
      />
    </g>

    <g class="animate-illustration-float">
      <path
        d="M155 166C 138 166 126 153 128 138 130 124 143 115 157 117 163 99 183 88 204 92 222 95 235 109 237 124 253 122 268 132 270 148 272 160 261 166 250 166Z"
        class="fill-zinc-900 dark:fill-white"
      />
      <path
        d="M145 143c0-9 6-16 14-18"
        fill="none"
        class="stroke-white/30 dark:stroke-zinc-900/25"
        stroke-width="2.2"
        stroke-linecap="round"
      />
    </g>

    <Sparkle x={334} y={66} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={72} y={108} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
