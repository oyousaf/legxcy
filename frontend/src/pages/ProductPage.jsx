import { useMemo } from "react";
import { Link, useParams, useViewTransitionState } from "react-router";
import { LuArrowLeft, LuPlus } from "react-icons/lu";
import { DRIVES, formatPrice, parseBike, powerClass, sortBikes } from "../lib/bike";
import { button, textLink } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { useProductStore } from "../stores/useProductStore";
import { useCartStore } from "../stores/useCartStore";
import BikeCutout from "../components/BikeCutout";
import BikeWall from "../components/BikeWall";
import PowerRamp from "../components/PowerRamp";
import Loader from "../components/Loader";
import Seo from "../components/Seo";
import NotFoundPage from "./NotFoundPage";

export default function ProductPage() {
  const { id } = useParams();
  const { products, status } = useProductStore();
  const bike = products.find((p) => p.id === id);

  if (status !== "ready") return <Loader />;
  if (!bike) return <NotFoundPage />;
  return <Product bike={bike} products={products} />;
}

function Product({ bike, products }) {
  const addToCart = useCartStore((s) => s.addToCart);
  const arriving = useViewTransitionState(`/bike/${bike.id}`);
  const { model, kw, volts, ah, kwh } = parseBike(bike.name);
  const group = powerClass(kw);
  const drive = DRIVES[bike.category];
  useGround(group.key);

  const byPower = useMemo(() => sortBikes(products.filter((p) => parseBike(p.name).kw), "power").reverse(), [products]);
  const rank = byPower.length - byPower.findIndex((p) => p.id === bike.id);

  const similar = useMemo(() => {
    const gap = (p) => Math.abs((parseBike(p.name).kw ?? 0) - (kw ?? 0));
    return products
      .filter((p) => p.id !== bike.id && p.category === bike.category)
      .sort((a, b) => gap(a) - gap(b))
      .slice(0, 4);
  }, [products, bike, kw]);

  const energy = kwh ?? (volts && ah ? Number(((volts * ah) / 1000).toFixed(1)) : null);
  const facts = [
    ["Peak power", kw, "kW", kw && `${Math.round(kw * 1.341)} hp`],
    ["Weight", bike.weightKg && Number(bike.weightKg), "kg", `${Math.round(bike.weightKg * 2.20462)} lb`],
    ["Seat height", bike.seatHeightMm, "mm", `${(bike.seatHeightMm / 25.4).toFixed(1)} in`],
    ["Energy", energy, "kWh", [volts && `${volts} V`, ah && `${ah} Ah`].filter(Boolean).join(", ")],
  ].filter(([, value]) => value);

  const figure = kw ? String(kw) : "";

  return (
    <>
      <Seo title={model} description={bike.description || `${model}, ${formatPrice(bike.price)}.`} path={`/bike/${bike.id}`} image={bike.image} />

      <section className="mx-auto max-w-400 px-4 pb-16 sm:px-8 lg:pb-24">
        <Link viewTransition to={`/category/all?power=${group.key}`} className={`${textLink} inline-flex min-h-12 items-center gap-2`}>
          <LuArrowLeft aria-hidden /> {group.label} bikes
        </Link>

        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <div className="@container relative aspect-5/4 self-start lg:sticky lg:top-22 lg:aspect-auto lg:h-[calc(100svh-10rem)] lg:max-h-190">
            {figure && (
              <p
                aria-hidden
                className={`race-number absolute inset-x-0 top-[3%] text-center whitespace-nowrap ${figure.length > 2 ? "text-[56cqw]" : "text-[70cqw]"}`}
              >
                {figure}
              </p>
            )}
            <BikeCutout
              src={bike.image}
              alt={model}
              priority
              sizes="(min-width: 1024px) 58vw, 92vw"
              style={arriving ? { viewTransitionName: "bike" } : undefined}
              className="absolute inset-x-0 bottom-0 mx-auto h-[86%] w-[96%]"
            />
          </div>

          <div className="lg:py-4">
            <h1 className="display text-[clamp(3rem,6vw,6rem)]">{model}</h1>
            <p className="mt-5 text-4xl font-bold tabular">{formatPrice(bike.price)}</p>
            <p className="mt-1 text-ink/85">Price includes VAT</p>

            {bike.description && <p className="mt-6 max-w-xl text-lg leading-relaxed">{bike.description}</p>}

            <button type="button" onClick={() => addToCart(bike)} className={`${button.primary} mt-7 min-h-14 w-full text-lg sm:w-auto sm:px-10`}>
              <LuPlus size={22} aria-hidden /> Add to cart
            </button>

            <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-8">
              {facts.map(([name, value, unit, note]) => (
                <div key={name} className="flex flex-col">
                  <dt className="font-semibold">{name}</dt>
                  <dd className="mt-1">
                    <span className="display text-6xl tabular sm:text-7xl">{value}</span>
                    <span className="ml-1.5 text-xl font-semibold">{unit}</span>
                    {note && <span className="mt-1 block text-ink/85">{note}</span>}
                  </dd>
                </div>
              ))}
            </dl>

            {rank > 0 && figure && (
              <div className="mt-12">
                <PowerRamp bikes={byPower} activeId={bike.id} className="h-20" />
                <p className="mt-2.5 border-t-3 border-ink pt-2.5 font-semibold">
                  {rank === 1 ? "The most powerful bike we list" : `Number ${rank} of ${byPower.length} for power`}
                </p>
              </div>
            )}

            {drive && (
              <p className="mt-10 max-w-xl">
                <strong className="font-bold">{drive.label}.</strong> {drive.blurb}
              </p>
            )}
          </div>
        </div>
      </section>

      <BikeWall id="similar-heading" title="Closest in power" bikes={similar} />
    </>
  );
}
