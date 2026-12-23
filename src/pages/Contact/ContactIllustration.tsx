import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const ContactIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop />

    <g transform="rotate(-6 200 155)">
      <rect
        x="82"
        y="90"
        width="236"
        height="142"
        rx="14"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="82"
        y="84"
        width="236"
        height="142"
        rx="14"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <rect
        x="274"
        y="97"
        width="34"
        height="42"
        rx="4"
        class="fill-stone-50 stroke-stone-300 dark:fill-zinc-800 dark:stroke-white/20"
        stroke-width="1.25"
        stroke-dasharray="2.5 2.5"
      />
      <rect x="280" y="103" width="22" height="22" rx="5" class="fill-zinc-900 dark:fill-white" />
      <text
        x="291"
        y="117.5"
        text-anchor="middle"
        class="fill-white text-[10px] font-bold dark:fill-zinc-900"
      >
        PG
      </text>

      <rect x="98" y="104" width="92" height="7" rx="3.5" class="fill-zinc-900 dark:fill-white" />
      <rect
        x="98"
        y="122"
        width="94"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="98"
        y="135"
        width="78"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="98"
        y="148"
        width="88"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <rect
        x="98"
        y="161"
        width="60"
        height="4.5"
        rx="2.25"
        class="fill-stone-300 dark:fill-white/15"
      />
      <path
        d="M98 193c8-8 14 8 24 0s16-8 24 0 14 6 22-2"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="2"
        stroke-linecap="round"
      />
      <circle cx="176" cy="191" r="1.6" class="fill-zinc-900 dark:fill-white" />

      <path
        d="M204 180v30"
        fill="none"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.25"
      />
      <rect
        x="218"
        y="182"
        width="68"
        height="4"
        rx="2"
        class="fill-stone-300/80 dark:fill-white/15"
      />
      <rect
        x="226"
        y="193"
        width="60"
        height="4"
        rx="2"
        class="fill-stone-300/80 dark:fill-white/15"
      />
      <rect
        x="218"
        y="204"
        width="68"
        height="4"
        rx="2"
        class="fill-stone-300/80 dark:fill-white/15"
      />
    </g>

    <g
      fill="none"
      class="stroke-stone-400/80 dark:stroke-white/30"
      stroke-width="1.4"
      stroke-linecap="round"
    >
      <path d="M30 223q5-4 10 0t10 0 10 0 10 0" />
      <path d="M30 231q5-4 10 0t10 0 10 0 10 0" />
      <path d="M30 239q5-4 10 0t10 0 10 0 10 0" />
    </g>
    <g transform="rotate(-8 104 231)">
      <circle
        cx="104"
        cy="231"
        r="24"
        fill="none"
        class="stroke-stone-400 dark:stroke-white/30"
        stroke-width="1.5"
      />
      <circle
        cx="104"
        cy="231"
        r="18"
        fill="none"
        class="stroke-stone-400/80 dark:stroke-white/25"
        stroke-width="1.25"
        stroke-dasharray="2.5 3"
      />
      <Sparkle x={104} y={231} scale={0.85} class="fill-stone-400 dark:fill-white/35" />
    </g>

    <path
      d="M206 86c7-13 17-8 32-18"
      fill="none"
      class="stroke-stone-400 dark:stroke-white/30"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-dasharray="0.5 7"
    />
    <Sparkle x={322} y={44} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={214} y={52} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />

    <g transform="translate(230 30) rotate(-9) scale(0.78)">
      <g class="animate-illustration-float">
        <path d="M80 0 0 22 36 40Z" class="fill-zinc-900 dark:fill-white" />
        <path d="M80 0 36 40 12 58Z" class="fill-zinc-900/70 dark:fill-white/70" />
        <path
          d="M80 0 36 40"
          fill="none"
          class="stroke-white/70 dark:stroke-zinc-900/60"
          stroke-width="1.5"
          stroke-linecap="round"
        />
      </g>
    </g>
  </svg>
);
