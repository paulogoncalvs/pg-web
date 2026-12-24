import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const PrivacyIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={150} />

    <g transform="rotate(-3 200 152)">
      <rect
        x="104"
        y="82"
        width="184"
        height="152"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="104"
        y="76"
        width="184"
        height="152"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <rect x="122" y="94" width="74" height="7" rx="3.5" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="224"
        y="94"
        width="46"
        height="7"
        rx="3.5"
        class="fill-stone-300 dark:fill-white/15"
      />
      <path
        d="M122 112h144"
        fill="none"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.25"
      />

      <rect
        x="122"
        y="126"
        width="140"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="122"
        y="137"
        width="48"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="174"
        y="133.5"
        width="44"
        height="11"
        rx="3.5"
        class="fill-zinc-900 dark:fill-white"
      />
      <rect
        x="223"
        y="137"
        width="39"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="122"
        y="148"
        width="120"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="122"
        y="159"
        width="134"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="122"
        y="170"
        width="86"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
    </g>

    <g transform="rotate(6 280 202)">
      <g class="animate-illustration-float">
        <path
          d="M265 186v-10a15 15 0 0 1 30 0v10"
          fill="none"
          class="stroke-zinc-900 dark:stroke-white"
          stroke-width="6.5"
          stroke-linecap="round"
        />
        <rect x="254" y="184" width="52" height="40" rx="9" class="fill-zinc-900 dark:fill-white" />
        <path
          d="M264 192c0-3 2-5 5-5"
          fill="none"
          class="stroke-white/30 dark:stroke-zinc-900/25"
          stroke-width="1.5"
          stroke-linecap="round"
        />
        <circle cx="280" cy="199" r="5" class="fill-white dark:fill-zinc-900" />
        <rect
          x="277.5"
          y="201"
          width="5"
          height="12"
          rx="2.5"
          class="fill-white dark:fill-zinc-900"
        />
      </g>
    </g>

    <Sparkle x={332} y={64} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={76} y={108} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
