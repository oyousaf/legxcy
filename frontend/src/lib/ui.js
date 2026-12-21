// Shared class recipes. Shapes are hard-edged with a 2px radius throughout;
// the primary action is the only thing that wears volt.
const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xs px-5 text-sm font-semibold tracking-wide uppercase transition-[background-color,color,border-color,translate] duration-200 ease-snap disabled:pointer-events-none disabled:opacity-50 active:translate-y-px";

export const button = {
  primary: `${base} bg-volt text-ink hover:bg-bone`,
  secondary: `${base} border border-bone/30 text-bone hover:border-volt hover:text-volt`,
  ghost: `${base} px-3 text-bone/80 hover:text-volt`,
  danger: `${base} border border-signal/60 text-signal hover:bg-signal hover:text-ink`,
};

export const field =
  "block min-h-11 w-full rounded-xs border border-ink-line bg-ink-deep px-3.5 py-2.5 text-bone placeholder:text-bone/40 transition-colors hover:border-bone/40 focus:border-volt focus:outline-hidden";

export const label = "mb-1.5 block font-mono text-xs tracking-wider text-bone/70 uppercase";

export const eyebrow = "font-mono text-xs tracking-[0.18em] text-volt uppercase";
