import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const AboutIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={68} />

    <g transform="rotate(3 200 152)">
      <rect
        x="86"
        y="88"
        width="228"
        height="140"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="86"
        y="82"
        width="228"
        height="140"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <circle cx="102" cy="97" r="2.75" class="fill-zinc-900 dark:fill-white" />
      <circle cx="112" cy="97" r="2.75" class="fill-stone-300 dark:fill-white/20" />
      <circle cx="122" cy="97" r="2.75" class="fill-stone-300 dark:fill-white/20" />
      <path
        d="M100 108h200"
        fill="none"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.25"
      />

      <rect
        x="100"
        y="118"
        width="56"
        height="88"
        rx="7"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1.25"
        stroke-dasharray="2.5 2.5"
      />
      <circle cx="112" cy="130" r="6" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="122"
        y="127"
        width="24"
        height="5"
        rx="2.5"
        class="fill-stone-400/80 dark:fill-white/25"
      />
      <rect
        x="108"
        y="144"
        width="40"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="108"
        y="154"
        width="32"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="108"
        y="164"
        width="36"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="108"
        y="180"
        width="28"
        height="10"
        rx="5"
        class="fill-zinc-900/90 dark:fill-white/90"
      />

      <rect
        x="168"
        y="118"
        width="130"
        height="36"
        rx="6"
        class="fill-stone-900/5 dark:fill-white/10"
      />
      <rect x="178" y="127" width="62" height="6" rx="3" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="178"
        y="138"
        width="88"
        height="4"
        rx="2"
        class="fill-stone-300 dark:fill-white/15"
      />

      <rect
        x="168"
        y="162"
        width="61"
        height="32"
        rx="6"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1.25"
      />
      <rect
        x="176"
        y="171"
        width="28"
        height="4"
        rx="2"
        class="fill-zinc-900/80 dark:fill-white/70"
      />
      <rect
        x="176"
        y="180"
        width="40"
        height="3.5"
        rx="1.75"
        class="fill-stone-300 dark:fill-white/15"
      />

      <rect
        x="237"
        y="162"
        width="61"
        height="32"
        rx="6"
        class="fill-stone-50 stroke-stone-300 dark:fill-white/5 dark:stroke-white/15"
        stroke-width="1.25"
      />
      <rect
        x="245"
        y="171"
        width="24"
        height="4"
        rx="2"
        class="fill-zinc-900/80 dark:fill-white/70"
      />
      <rect
        x="245"
        y="180"
        width="38"
        height="3.5"
        rx="1.75"
        class="fill-stone-300 dark:fill-white/15"
      />

      <rect
        x="100"
        y="213"
        width="86"
        height="3.5"
        rx="1.75"
        class="fill-stone-300/80 dark:fill-white/15"
      />
    </g>

    <g transform="translate(298 194) rotate(38)">
      <g class="animate-illustration-float">
        <rect
          x="-6"
          y="-56"
          width="12"
          height="10"
          rx="2.5"
          class="fill-stone-300 dark:fill-white/25"
        />
        <rect x="-6" y="-46" width="12" height="36" class="fill-zinc-900 dark:fill-white" />
        <path
          d="M-6-10H6L0 4Z"
          class="fill-stone-200 stroke-stone-400 dark:fill-white/20 dark:stroke-white/35"
          stroke-width="1.25"
          stroke-linejoin="round"
        />
        <path d="M-2.4-2.3 0 4 2.4-2.3Z" class="fill-zinc-900 dark:fill-white" />
      </g>
    </g>

    <Sparkle x={330} y={68} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={76} y={112} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
