import { parseBike, powerClass } from "../../lib/bike";
import BikeCutout from "../BikeCutout";

export function Thumb({ bike, className = "" }) {
  return (
    <span
      data-power={powerClass(parseBike(bike?.name).kw).key}
      className={`block aspect-4/3 rounded-lg p-1.5 ${bike ? "bg-(--tile)" : "bg-current/15"} ${className}`}
    >
      <BikeCutout src={bike?.image} className="size-full" />
    </span>
  );
}

export function FilterPills({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.label}
          type="button"
          data-power={o.power}
          aria-pressed={value === o.key}
          onClick={() => onChange(o.key)}
          className={`min-h-11 rounded-full px-4 font-semibold transition-colors ${
            value === o.key ? "bg-(--tile,var(--color-bone)) text-ink" : "bg-panel hover:bg-bone hover:text-ink"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Label and value pairs inside a detail dialog.
export function Facts({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="text-sm text-ink/80">{k}</dt>
          <dd className="font-semibold wrap-break-word tabular">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
