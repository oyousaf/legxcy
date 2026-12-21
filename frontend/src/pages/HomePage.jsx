import { useMemo, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import { DRIVES, MAX_KW, formatPrice, parseBike, sortBikes } from "../lib/bike";
import { button, eyebrow } from "../lib/ui";
import { useProductStore } from "../stores/useProductStore";
import BikeStage from "../components/BikeStage";
import BikeCard from "../components/BikeCard";
import DriveDiagram from "../components/DriveDiagram";
import Seo from "../components/Seo";

const pad = (n) => String(n).padStart(2, "0");

export default function HomePage() {
  const { products, status } = useProductStore();
  const featured = useMemo(() => sortBikes(products.filter((p) => p.isFeatured), "power").slice(0, 8), [products]);
  const ladder = useMemo(() => sortBikes(products.filter((p) => parseBike(p.name).kw), "power").slice(0, 8), [products]);
  const latest = useMemo(() => sortBikes(products, "newest").slice(0, 4), [products]);

  return (
    <>
      <Seo
        description="Electric dirt bikes, pit bikes and e-motos from Sur-Ron, Talaria, E Ride Pro, Altis and more, ranked by power and priced in pounds."
        path="/"
      />
      <Hero featured={featured} loading={status !== "ready"} />
      {ladder.length > 0 && <PowerLadder bikes={ladder} />}
      <Drives products={products} />
      {latest.length > 0 && (
        <section className="mx-auto max-w-360 px-4 py-24 sm:px-8" aria-labelledby="latest-heading">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={eyebrow}>Just in</p>
              <h2 id="latest-heading" className="display mt-3 text-5xl sm:text-8xl">New on the floor</h2>
            </div>
            <Link viewTransition to="/category/all?sort=newest" className={button.secondary}>
              Everything new <LuArrowRight aria-hidden />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {latest.map((p) => (
              <BikeCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function Hero({ featured, loading }) {
  const [index, setIndex] = useState(0);
  const bike = featured[Math.min(index, featured.length - 1)];
  const specs = bike ? parseBike(bike.name) : null;

  const readout = specs && [
    { k: "Peak power", v: specs.kw ? `${specs.kw}` : "—", u: "kW" },
    { k: "Voltage", v: specs.volts ?? "—", u: "V" },
    { k: "Capacity", v: specs.ah ?? specs.kwh ?? "—", u: specs.ah ? "Ah" : specs.kwh ? "kWh" : "Ah" },
    { k: "From", v: formatPrice(bike.price), u: "" },
  ];

  return (
    <section className="relative overflow-hidden border-b border-ink-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-ink-line)_1px,transparent_1px)] bg-size-[calc(100%/12)_100%] opacity-40"
      />
      <div className="relative mx-auto grid max-w-360 gap-10 px-4 pt-14 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-20 lg:pb-24">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className={eyebrow}>Electric off-road · UK prices</p>
          <h1 className="display mt-6 text-[clamp(4rem,19vw,10rem)] lg:text-[min(8vw,7.5rem)]">
            All torque.
            <br />
            <span className="text-volt">No noise.</span>
          </h1>
          <p className="mt-8 max-w-md text-lg text-bone/75">
            Dirt bikes, pit bikes and e-motos from the brands moving the sport, from a first bike for the
            youngest riders to full-size electric motocross.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link viewTransition to="/category/all" className={button.primary}>
              Browse the machines <LuArrowRight aria-hidden />
            </Link>
            <a href="#drives" className={button.secondary}>
              Hub or mid drive?
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-ink-line bg-ink-deep/60">
            <div className="flex items-center justify-between border-b border-ink-line px-4 py-3 font-mono text-xs tracking-[0.14em] text-bone/60 uppercase">
              <span>Featured machine</span>
              <span className="tabular" aria-hidden>
                {featured.length ? `${pad(index + 1)} / ${pad(featured.length)}` : "-- / --"}
              </span>
            </div>

            <div className="relative aspect-16/11 bg-bone">
              <AnimatePresence initial={false} mode="popLayout">
                {bike ? (
                  <motion.div
                    key={bike.id}
                    className="absolute inset-0"
                    initial={{ opacity: 0, x: 40 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.45, ease: [0.2, 0.9, 0.1, 1] }}
                  >
                    <BikeStage src={bike.image} alt={bike.name} priority className="size-full" />
                  </motion.div>
                ) : (
                  <div className="absolute inset-0 animate-pulse bg-bone-dim" aria-hidden />
                )}
              </AnimatePresence>
              {bike && (
                <Link viewTransition
                  to={`/bike/${bike.id}`}
                  className="absolute right-3 bottom-3 flex min-h-11 items-center gap-1.5 rounded-xs bg-ink px-4 text-xs font-bold tracking-wider text-bone uppercase transition-colors hover:bg-volt hover:text-ink"
                >
                  View machine <LuArrowUpRight aria-hidden />
                </Link>
              )}
            </div>

            <div aria-live="polite" className="border-t border-ink-line px-4 pt-4">
              <p className="min-h-7 font-display text-2xl font-extrabold tracking-wide uppercase">{specs?.model ?? (loading ? "Loading…" : "")}</p>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-4">
              {(readout ?? Array(4).fill({ k: "—", v: "—", u: "" })).map((r, i) => (
                <div key={i} className="border-ink-line px-4 py-4 max-sm:odd:border-r sm:not-last:border-r">
                  <dt className="font-mono text-[0.68rem] tracking-[0.16em] text-bone/50 uppercase">{r.k}</dt>
                  <dd className="mt-1 font-mono text-2xl font-semibold tabular">
                    {r.v}
                    {r.u && <span className="ml-1 text-sm text-bone/50">{r.u}</span>}
                  </dd>
                </div>
              ))}
            </dl>

            {featured.length > 1 && (
              <div className="grid grid-cols-4 border-t border-ink-line sm:flex" role="group" aria-label="Choose a featured machine">
                {featured.map((p, i) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-pressed={i === index}
                    aria-label={parseBike(p.name).model}
                    title={parseBike(p.name).model}
                    className={`min-h-12 flex-1 border-ink-line font-mono text-sm tabular transition-colors max-sm:nth-[n+5]:border-t not-last:border-r ${
                      i === index ? "bg-volt font-bold text-ink" : "text-bone/60 hover:bg-ink-raised hover:text-bone"
                    }`}
                  >
                    {pad(i + 1)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function PowerLadder({ bikes }) {
  return (
    <section className="mx-auto max-w-360 px-4 py-24 sm:px-8" aria-labelledby="ladder-heading">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className={eyebrow}>Power ladder</p>
          <h2 id="ladder-heading" className="display mt-3 text-[clamp(3rem,13vw,5.25rem)] lg:text-[min(5vw,5.25rem)]">
            Ranked
            <br />
            by kilowatt
          </h2>
          <p className="mt-6 max-w-sm text-bone/70">
            Peak power on one scale, 0 to {MAX_KW} kW, so a pit bike and a race-bred e-moto sit side by side honestly. Full-size motocross runs off the end.
          </p>
          <Link viewTransition to="/category/all" className={`${button.secondary} mt-8`}>
            Full line-up <LuArrowRight aria-hidden />
          </Link>
        </div>

        <ol className="border-t border-ink-line lg:col-span-8">
          {bikes.map((p, i) => {
            const { model, kw } = parseBike(p.name);
            return (
              <li key={p.id} className="group relative grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 gap-y-2 border-b border-ink-line py-4 sm:grid-cols-[3rem_minmax(0,16rem)_1fr_6rem]">
                <span className="font-mono text-sm text-bone/45 tabular">{pad(i + 1)}</span>
                <Link viewTransition to={`/bike/${p.id}`} className="font-display text-lg font-extrabold tracking-wide uppercase after:absolute after:inset-0 group-hover:text-volt">
                  {model}
                </Link>
                <span className="font-mono text-sm tabular sm:order-last sm:text-right">{formatPrice(p.price)}</span>
                <div className="col-span-3 flex items-center gap-3 sm:col-span-1">
                  <span className="relative h-2 flex-1 bg-bone/10">
                    <span
                      className={`absolute inset-y-0 left-0 origin-left transition-transform duration-500 ease-snap group-hover:scale-x-[1.02] ${kw > MAX_KW ? "bg-signal" : "bg-volt"}`}
                      style={{ width: `${(Math.min(kw, MAX_KW) / MAX_KW) * 100}%` }}
                    />
                  </span>
                  <span className="w-16 text-right font-mono text-sm tabular">{kw} kW</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function Drives({ products }) {
  return (
    <section id="drives" className="scroll-mt-20 border-y border-ink-line bg-ink-deep" aria-labelledby="drives-heading">
      <div className="mx-auto max-w-360 px-4 py-24 sm:px-8">
        <p className={eyebrow}>Drive types</p>
        <h2 id="drives-heading" className="display mt-3 max-w-3xl text-5xl sm:text-8xl">
          Where the motor sits changes everything
        </h2>
        <div className="mt-14 grid gap-px bg-ink-line md:grid-cols-2">
          {Object.entries(DRIVES).map(([key, drive]) => {
            const bikes = products.filter((p) => p.category === key);
            const from = bikes.length ? Math.min(...bikes.map((p) => p.price)) : null;
            return (
              <Link viewTransition key={key} to={`/category/${key}`} className="group flex flex-col bg-ink-deep p-8 transition-colors hover:bg-ink sm:p-10">
                <div className="flex items-baseline justify-between font-mono text-xs tracking-[0.16em] text-bone/55 uppercase">
                  <span>{bikes.length} machines</span>
                  {from !== null && <span>From {formatPrice(from)}</span>}
                </div>
                <div className="my-8 max-w-sm self-center text-bone">
                  <DriveDiagram drive={key} />
                </div>
                <h3 className="display flex items-center justify-between text-4xl sm:text-6xl">
                  {drive.label}
                  <LuArrowRight className="transition-transform duration-300 group-hover:translate-x-1 group-hover:text-volt" aria-hidden />
                </h3>
                <p className="mt-4 max-w-md text-bone/70">{drive.blurb}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
