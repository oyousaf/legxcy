import { parseBike } from "../lib/bike";

// Every bike in the shop as one bar, weakest to strongest. Square-root scale,
// so a 1 kW bike still shows next to a 45 kW one.
export default function PowerRamp({ bikes, activeId, className = "" }) {
  const top = Math.sqrt(Math.max(1, ...bikes.map((b) => parseBike(b.name).kw ?? 0)));
  return (
    <div aria-hidden className={`flex items-end ${className}`}>
      {bikes.map((b) => {
        const active = b.id === activeId;
        return (
          <span key={b.id} className="flex h-full flex-1 items-end px-px sm:px-0.75">
            <span
              className={`w-full origin-bottom rounded-t-xs transition-[background-color,scale] duration-300 ease-snap ${active ? "scale-y-112 bg-ink" : "bg-ink/25"}`}
              style={{ height: `${(Math.sqrt(parseBike(b.name).kw ?? 0) / top) * 88}%` }}
            />
          </span>
        );
      })}
    </div>
  );
}
