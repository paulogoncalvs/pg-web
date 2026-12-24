import type { FunctionalComponent } from "preact";

interface SparkleProps {
  x: number;
  y: number;
  scale?: number;
  class?: string;
}

export const Sparkle: FunctionalComponent<SparkleProps> = ({ x, y, scale = 1, class: classes }) => (
  <path
    d="M0-6c.7 4 2 5.3 6 6-4 .7-5.3 2-6 6-.7-4-2-5.3-6-6 4-.7 5.3-2 6-6Z"
    transform={`translate(${x} ${y}) scale(${scale})`}
    class={classes}
  />
);

interface OrbitBackdropProps {
  accentRotation?: number;
}

export const OrbitBackdrop: FunctionalComponent<OrbitBackdropProps> = ({
  accentRotation = -64,
}) => (
  <>
    <g fill="none">
      <circle
        cx="200"
        cy="142"
        r="124"
        class="stroke-stone-200 dark:stroke-white/10"
        stroke-width="1.25"
      />
      <circle
        cx="200"
        cy="142"
        r="104"
        class="stroke-stone-300 dark:stroke-white/15"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-dasharray="0.5 7.5"
      />
      <circle
        cx="200"
        cy="142"
        r="124"
        class="stroke-stone-400/80 dark:stroke-white/25"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-dasharray="58 721"
        transform={`rotate(${accentRotation} 200 142)`}
      />
    </g>
    <circle
      cx="83.5"
      cy="184.4"
      r="3.5"
      class="fill-white stroke-stone-400 dark:fill-zinc-900 dark:stroke-white/35"
      stroke-width="1.25"
    />
    <circle cx="316.5" cy="184.4" r="3" class="fill-zinc-900 dark:fill-white" />
    <circle cx="262" cy="34.6" r="2.25" class="fill-stone-400 dark:fill-white/40" />
  </>
);
