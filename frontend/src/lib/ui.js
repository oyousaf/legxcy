// Shared class recipes. Controls are ink pills, so they hold up on every ground colour.
const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold transition-[background-color,color,scale] duration-200 ease-snap disabled:pointer-events-none disabled:opacity-50 active:scale-97";

export const button = {
  primary: `${base} bg-ink text-white hover:bg-ink-soft`,
  secondary: `${base} border-2 border-ink text-ink hover:bg-ink hover:text-white`,
  danger: `${base} bg-alarm text-white hover:bg-ink`,
};

export const field =
  "block min-h-12 w-full rounded-lg border-2 border-ink/25 bg-white px-4 py-2.5 text-base text-ink placeholder:text-ink/60 transition-colors hover:border-ink/50 focus:border-ink focus:outline-hidden";

export const label = "mb-1.5 block text-sm font-semibold";

export const textLink = "font-semibold underline decoration-2 underline-offset-4 hover:decoration-4";
