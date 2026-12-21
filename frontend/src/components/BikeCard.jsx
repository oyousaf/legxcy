import { Link, useViewTransitionState } from "react-router";
import { LuPlus } from "react-icons/lu";
import { parseBike, formatPrice } from "../lib/bike";
import { useCartStore } from "../stores/useCartStore";
import BikeStage from "./BikeStage";
import PowerMeter from "./PowerMeter";

export default function BikeCard({ product, priority = false }) {
  const addToCart = useCartStore((s) => s.addToCart);
  const to = `/bike/${product.id}`;
  // Only the card being opened carries the shared name, so it morphs into the product stage.
  const morphing = useViewTransitionState(to);
  const { model, kw, volts, ah, kwh } = parseBike(product.name);
  const chips = [volts && `${volts}V`, ah ? `${ah}Ah` : kwh && `${kwh}kWh`, product.category === "mid" ? "Mid drive" : "Hub drive"].filter(Boolean);

  return (
    <article className="group relative flex flex-col border border-ink-line bg-ink-deep/40 transition-colors duration-300 hover:border-bone/40">
      <BikeStage
        src={product.image}
        alt=""
        priority={priority}
        style={morphing ? { viewTransitionName: "bike-stage" } : undefined}
        className="aspect-4/3 transition-[filter] duration-500 group-hover:brightness-[1.03]"
      />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="font-display text-2xl leading-none font-extrabold tracking-wide uppercase">
          <Link viewTransition to={to} className="after:absolute after:inset-0 focus-visible:outline-hidden after:focus-visible:outline-2 after:focus-visible:outline-volt">
            {model}
          </Link>
        </h3>
        <ul className="flex flex-wrap gap-1.5" aria-label="Specs">
          {chips.map((c) => (
            <li key={c} className="border border-ink-line px-2 py-0.5 font-mono text-[0.7rem] tracking-wide text-bone/70 uppercase">
              {c}
            </li>
          ))}
        </ul>
        <div className="text-bone/90">
          <PowerMeter kw={kw} />
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-ink-line pt-4">
          <p className="font-mono text-xl font-semibold tabular">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="relative z-10 flex min-h-11 items-center gap-1.5 rounded-xs border border-bone/25 px-3.5 text-xs font-bold tracking-wider uppercase transition-colors hover:border-volt hover:bg-volt hover:text-ink"
          >
            <LuPlus size={16} aria-hidden />
            Add<span className="sr-only"> {model} to cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
