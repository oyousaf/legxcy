import { Link, useViewTransitionState } from "react-router";
import { LuPlus } from "react-icons/lu";
import { DRIVES, batteryText, formatPrice, parseBike, powerClass } from "../lib/bike";
import { useCartStore } from "../stores/useCartStore";
import BikeCutout from "./BikeCutout";

// A tile in the wall: no gaps, no frame, just the class colour, the kW figure
// and the bike standing in front of it. `alt` lifts every other tile a shade.
export default function BikeCard({ product, priority = false, alt = false, heading: Heading = "h3" }) {
  const addToCart = useCartStore((s) => s.addToCart);
  const to = `/bike/${product.id}`;
  // Only the card being opened carries the shared name, so it morphs into the product page.
  const morphing = useViewTransitionState(to);
  const specs = parseBike(product.name);
  const { model, kw } = specs;
  const figure = kw ? String(kw) : "";

  return (
    <article
      data-power={powerClass(kw).key}
      className={`group @container relative flex h-full flex-col ${alt ? "bg-[color-mix(in_oklab,var(--tile)_90%,white)]" : "bg-(--tile)"}`}
    >
      <div className="relative aspect-6/5 overflow-hidden">
        {figure && (
          <p className={`race-number absolute top-[7cqw] left-[6cqw] flex items-start ${figure.length > 2 ? "text-[46cqw]" : "text-[60cqw]"}`}>
            {figure}
            <span className="sr-only"> kW peak power</span>
            <span aria-hidden className="ml-[2cqw] text-[11cqw] tracking-normal text-ink">kW</span>
          </p>
        )}
        <BikeCutout
          src={product.image}
          priority={priority}
          sizes={priority ? "(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, 44vw" : undefined}
          style={morphing ? { viewTransitionName: "bike" } : undefined}
          className="absolute inset-x-[6%] bottom-0 mx-auto h-[70%] w-[88%] transition-transform duration-500 ease-snap group-hover:translate-x-[2.5%] motion-reduce:transform-none"
        />
      </div>
      <div className="flex flex-1 flex-col p-[6cqw] pt-[7cqw]">
        <Heading className="display text-[clamp(1.35rem,9cqw,2.1rem)]">
          <Link
            viewTransition
            to={to}
            className="after:absolute after:inset-0 focus-visible:outline-hidden after:focus-visible:outline-3 after:focus-visible:-outline-offset-6 after:focus-visible:outline-ink"
          >
            {model}
          </Link>
        </Heading>
        <p className="mt-2 text-sm text-ink/85">
          {[batteryText(specs), DRIVES[product.category]?.label.toLowerCase()].filter(Boolean).join(", ")}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className="text-lg font-bold tabular sm:text-xl">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => addToCart(product)}
            aria-label={`Add ${model} to cart`}
            title="Add to cart"
            className="relative z-10 -my-1 grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-[background-color,scale] duration-200 ease-snap hover:scale-110 hover:bg-ink-soft active:scale-95"
          >
            <LuPlus size={20} strokeWidth={2.5} aria-hidden />
          </button>
        </div>
      </div>
    </article>
  );
}
