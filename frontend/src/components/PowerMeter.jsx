import { LuChevronsRight } from "react-icons/lu";
import { MAX_KW } from "../lib/bike";

const SEGMENTS = 20;

// Peak power as a rev-counter strip, on a fixed 0-25 kW scale so every bike
// in the shop is comparable at a glance. Full-size motocross machines run past
// the end of the scale, so they pin the meter and show an overflow mark.
export default function PowerMeter({ kw, size = "sm" }) {
  const lit = kw ? Math.max(1, Math.round((Math.min(kw, MAX_KW) / MAX_KW) * SEGMENTS)) : 0;
  const over = kw > MAX_KW;
  const h = size === "lg" ? "h-4" : "h-2.5";
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 items-center gap-0.5" aria-hidden>
        {Array.from({ length: SEGMENTS }, (_, i) => (
          <span
            key={i}
            className={`${h} flex-1 rounded-[1px] ${
              i < lit ? (i >= SEGMENTS * 0.8 ? "bg-signal" : "bg-volt") : "bg-current opacity-15"
            }`}
          />
        ))}
        {over && <LuChevronsRight className="-mr-1 shrink-0 text-signal motion-safe:animate-pulse" />}
      </div>
      <span className="w-16 shrink-0 text-right font-mono text-xs tabular">
        {kw ? `${kw} kW` : "— kW"}
        <span className="sr-only"> peak power{over ? `, beyond the ${MAX_KW} kW scale` : ""}</span>
      </span>
    </div>
  );
}
