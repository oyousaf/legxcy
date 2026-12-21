import { useMemo } from "react";
import { Link, useParams, useViewTransitionState } from "react-router";
import { LuArrowLeft, LuShoppingBag } from "react-icons/lu";
import { DRIVES, formatPrice, parseBike, sortBikes } from "../lib/bike";
import { button, eyebrow } from "../lib/ui";
import { useProductStore } from "../stores/useProductStore";
import { useCartStore } from "../stores/useCartStore";
import BikeStage from "../components/BikeStage";
import BikeCard from "../components/BikeCard";
import PowerMeter from "../components/PowerMeter";
import Loader from "../components/Loader";
import Seo from "../components/Seo";
import NotFoundPage from "./NotFoundPage";

export default function ProductPage() {
  const { id } = useParams();
  const { products, status } = useProductStore();
  const addToCart = useCartStore((s) => s.addToCart);
  const arriving = useViewTransitionState(`/bike/${id}`);
  const bike = products.find((p) => p.id === id);

  const similar = useMemo(() => {
    if (!bike) return [];
    const kw = parseBike(bike.name).kw ?? 0;
    return sortBikes(products.filter((p) => p.id !== bike.id && p.category === bike.category), "power")
      .sort((a, b) => Math.abs((parseBike(a.name).kw ?? 0) - kw) - Math.abs((parseBike(b.name).kw ?? 0) - kw))
      .slice(0, 4);
  }, [products, bike]);

  if (status !== "ready") return <Loader />;
  if (!bike) return <NotFoundPage />;

  const { model, kw, volts, ah, kwh } = parseBike(bike.name);
  const drive = DRIVES[bike.category];
  const rows = [
    ["Peak power", kw ? `${kw} kW` : "Not listed"],
    ["Battery voltage", volts ? `${volts} V` : "Not listed"],
    ["Battery capacity", ah ? `${ah} Ah` : kwh ? `${kwh} kWh` : "Not listed"],
    ["Energy", kwh ? `${kwh} kWh` : volts && ah ? `${((volts * ah) / 1000).toFixed(1)} kWh` : "Not listed"],
    ["Weight", bike.weightKg ? `${Number(bike.weightKg)} kg (${Math.round(bike.weightKg * 2.20462)} lb)` : "Not listed"],
    ["Seat height", bike.seatHeightMm ? `${bike.seatHeightMm} mm (${(bike.seatHeightMm / 25.4).toFixed(1)} in)` : "Not listed"],
    ["Drive", drive?.label ?? bike.category],
  ];

  return (
    <>
      <Seo title={model} description={bike.description || `${model}, ${formatPrice(bike.price)}.`} path={`/bike/${bike.id}`} image={bike.image} />

      <div className="mx-auto max-w-360 px-4 pt-8 sm:px-8">
        <Link viewTransition to={`/category/${bike.category}`} className="inline-flex min-h-11 items-center gap-2 font-mono text-xs tracking-wider text-bone/65 uppercase hover:text-volt">
          <LuArrowLeft aria-hidden /> {drive?.label ?? "All"} machines
        </Link>
      </div>

      <section className="mx-auto grid max-w-360 gap-10 px-4 pt-4 pb-20 sm:px-8 lg:grid-cols-12">
        <BikeStage
          src={bike.image}
          alt={bike.name}
          priority
          className="aspect-4/3 border border-ink-line lg:col-span-7 lg:self-start"
          style={arriving ? { viewTransitionName: "bike-stage" } : undefined}
        />

        <div className="lg:col-span-5">
          <p className={eyebrow}>{drive?.label}</p>
          <h1 className="display mt-3 text-[clamp(3rem,6.5vw,5.5rem)]">{model}</h1>
          <p className="mt-6 font-mono text-4xl font-semibold tabular">{formatPrice(bike.price)}</p>
          <p className="mt-1 font-mono text-xs tracking-wider text-bone/50 uppercase">Price inc. VAT</p>

          <div className="mt-8 text-bone">
            <p className="mb-2 font-mono text-[0.68rem] tracking-[0.16em] text-bone/50 uppercase">Power, on a 0–25 kW scale</p>
            <PowerMeter kw={kw} size="lg" />
          </div>

          {bike.description && <p className="mt-8 text-lg leading-relaxed text-bone/80">{bike.description}</p>}

          <button type="button" onClick={() => addToCart(bike)} className={`${button.primary} mt-8 w-full sm:w-auto sm:px-10`}>
            <LuShoppingBag aria-hidden /> Add to cart
          </button>

          <dl className="mt-10 border-t border-ink-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-ink-line py-3">
                <dt className="font-mono text-xs tracking-wider text-bone/55 uppercase">{k}</dt>
                <dd className="font-mono text-sm tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="border-t border-ink-line bg-ink-deep" aria-labelledby="similar-heading">
          <div className="mx-auto max-w-360 px-4 py-20 sm:px-8">
            <h2 id="similar-heading" className="display mb-10 text-5xl sm:text-7xl">Closest in power</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {similar.map((p) => (
                <BikeCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
