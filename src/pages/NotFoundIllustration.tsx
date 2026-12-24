import type { FunctionalComponent } from "preact";

import { OrbitBackdrop, Sparkle } from "@/components/Illustration";

export const NotFoundIllustration: FunctionalComponent = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 400 280" class="h-auto w-full">
    <OrbitBackdrop accentRotation={28} />

    <g transform="rotate(4 200 152)">
      <rect
        x="84"
        y="92"
        width="232"
        height="136"
        rx="12"
        class="fill-stone-900/5 dark:fill-black/30"
      />
      <rect
        x="84"
        y="86"
        width="232"
        height="136"
        rx="12"
        class="fill-white/90 stroke-stone-300 dark:fill-zinc-900/85 dark:stroke-white/15"
        stroke-width="1.5"
      />

      <rect x="162" y="88" width="76" height="132" class="fill-stone-100/70 dark:fill-white/5" />
      <path
        d="M162 88v132M238 88v132"
        fill="none"
        class="stroke-stone-300/80 dark:stroke-white/15"
        stroke-width="1.25"
      />

      <path
        d="M98 146c26 0 44 8 58 24M276 158c-16 8-26 18-34 32s-12 24-22 32"
        fill="none"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.5"
        stroke-linecap="round"
      />

      <rect
        x="100"
        y="98"
        width="30"
        height="34"
        rx="5"
        class="fill-stone-50 stroke-stone-300 dark:fill-zinc-800 dark:stroke-white/20"
        stroke-width="1.25"
        stroke-dasharray="2.5 2.5"
      />
      <rect x="106" y="104" width="18" height="22" rx="4" class="fill-zinc-900 dark:fill-white" />
      <text
        x="115"
        y="119"
        text-anchor="middle"
        class="fill-white text-[12px] font-bold dark:fill-zinc-900"
      >
        ?
      </text>

      <path
        d="M124 196 C 134 172, 158 172, 174 184 C 190 196, 210 196, 226 180 C 242 164, 246 150, 262 131"
        fill="none"
        class="stroke-zinc-900 dark:stroke-white"
        stroke-width="2.25"
        stroke-linecap="round"
        stroke-dasharray="4.5 6.5"
      />

      <g class="animate-illustration-float">
        <path
          d="M262 131c-11-13-18-23-18-32a18 18 0 1 1 36 0c0 9-7 19-18 32Z"
          class="fill-zinc-900 dark:fill-white"
        />
        <circle cx="262" cy="99" r="6.5" class="fill-white dark:fill-zinc-900" />
      </g>
    </g>

    <g transform="rotate(-10 98 218)">
      <circle
        cx="98"
        cy="218"
        r="22"
        class="fill-white stroke-stone-400 dark:fill-zinc-900 dark:stroke-white/30"
        stroke-width="1.5"
      />
      <circle
        cx="98"
        cy="218"
        r="15.5"
        fill="none"
        class="stroke-stone-300 dark:stroke-white/20"
        stroke-width="1.25"
        stroke-dasharray="2.5 3"
      />
      <path d="M98 202l5 16-5 3.5-5-3.5Z" class="fill-zinc-900 dark:fill-white" />
      <path d="M98 234l-5-16 5-3.5 5 3.5Z" class="fill-stone-300 dark:fill-white/25" />
      <circle
        cx="98"
        cy="218"
        r="2"
        class="fill-white stroke-zinc-900 dark:fill-zinc-900 dark:stroke-white"
        stroke-width="1.25"
      />
    </g>

    <Sparkle x={334} y={66} scale={0.9} class="fill-stone-400 dark:fill-white/35" />
    <Sparkle x={74} y={116} scale={0.55} class="fill-stone-400/80 dark:fill-white/25" />
  </svg>
);
