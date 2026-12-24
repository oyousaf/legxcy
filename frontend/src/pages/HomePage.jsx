import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { LuArrowRight } from "react-icons/lu";
import { DRIVES, POWER_CLASSES, batteryText, formatPrice, parseBike, powerClass, sortBikes } from "../lib/bike";
import { photoSet } from "../lib/photo";
import { button, textLink } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { useProductStore } from "../stores/useProductStore";
import BikeCutout from "../components/BikeCutout";
import BikeWall from "../components/BikeWall";
import PowerRamp from "../components/PowerRamp";
import Seo from "../components/Seo";

// Where the throttle rests on load: the Falcon GT.
const START_KW = 16;
const HERO_SIZES = "(min-width: 1024px) 55vw, 92vw";

export default function HomePage() {
  const products = useProductStore((s) => s.products);
  const byPower = useMemo(() => sortBikes(products.filter((p) => parseBike(p.name).kw), "power").reverse(), [products]);
  const latest = useMemo(() => sortBikes(products, "newest").slice(0, 4), [products]);

  return (
    <>
      <Seo
        description="Electric dirt bikes, pit bikes and e-motos from Sur-Ron, Talaria, E Ride Pro, Altis and more, ranked by power and priced in pounds."
        path="/"
      />
      <Throttle bikes={byPower} />
      <Classes bikes={byPower} />
      <Drives products={products} />
      <BikeWall
        id="latest-heading"
        title="New on the floor"
        bikes={latest}
        action={
          <Link viewTransition to="/category/all?sort=newest" className={button.secondary}>
            See everything new <LuArrowRight aria-hidden />
          </Link>
        }
      />
    </>
  );
}

// Drag from the weakest bike in the shop to the strongest. The bike, its kW
// figure and the colour of the whole page follow.
function Throttle({ bikes }) {
  const [picked, setPicked] = useState(null);
  const [direction, setDirection] = useState(1);
  const preloaded = useRef(false);

  const start = useMemo(() => {
    let best = 0;
    bikes.forEach((b, i) => {
      if (Math.abs(parseBike(b.name).kw - START_KW) < Math.abs(parseBike(bikes[best].name).kw - START_KW)) best = i;
    });
    return best;
  }, [bikes]);

  const index = Math.min(picked ?? start, Math.max(0, bikes.length - 1));
  const bike = bikes[index];
  const specs = bike ? parseBike(bike.name) : null;
  const group = powerClass(specs?.kw ?? START_KW);
  useGround(group.key);

  // The other photos are only worth fetching once someone reaches for the throttle.
  const preload = () => {
    if (preloaded.current) return;
    preloaded.current = true;
    for (const b of bikes) {
      Object.assign(new Image(), { sizes: HERO_SIZES, srcset: photoSet(b.image) ?? "", src: b.image });
    }
  };

  const change = (e) => {
    const next = Number(e.target.value);
    setDirection(next > index ? 1 : -1);
    setPicked(next);
  };

  const figure = specs ? String(specs.kw) : "";

  return (
    <section className="relative flex min-h-[min(calc(100svh-4.5rem),62rem)] flex-col overflow-hidden" aria-labelledby="hero-heading">
      <div className="mx-auto grid w-full max-w-400 flex-1 px-4 pt-6 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:pt-10">
        <h1 id="hero-heading" className="display relative z-10 leading-[0.93] text-[clamp(3.75rem,17vw,6.5rem)] lg:text-[clamp(5rem,7.6vw,8.25rem)]">
          All torque.
          <br />
          No noise.
        </h1>

        <div className="relative @container min-h-[62vw] sm:min-h-[50vw] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0">
          {figure && (
            <p
              aria-hidden
              className={`race-number absolute top-[4%] right-0 left-0 text-center whitespace-nowrap ${figure.length > 2 ? "text-[56cqw]" : "text-[72cqw]"}`}
            >
              {figure}
            </p>
          )}
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            {bike && (
              <motion.div
                key={bike.id}
                custom={direction}
                variants={{
                  enter: (d) => ({ opacity: 0, x: `${d * 22}%`, rotate: d * 3 }),
                  rest: { opacity: 1, x: "0%", rotate: 0 },
                  leave: (d) => ({ opacity: 0, x: `${d * -22}%`, rotate: d * -3 }),
                }}
                initial="enter"
                animate="rest"
                exit="leave"
                transition={{ duration: 0.38, ease: [0.2, 0.9, 0.1, 1] }}
                className="absolute inset-0"
              >
                <BikeCutout src={bike.image} alt={specs.model} priority sizes={HERO_SIZES} className="absolute inset-x-0 bottom-0 mx-auto h-[88%] w-[94%]" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative z-10 mt-6 min-h-52 self-end lg:mt-0 lg:pb-2">
          {bike && (
            <>
              <p className="display text-[clamp(2rem,3.4vw,3.25rem)]">{specs.model}</p>
              <p className="mt-2 text-lg">
                <strong className="font-bold tabular">{formatPrice(bike.price)}</strong>
                <span className="text-ink/85">
                  {" "}for {specs.kw} kW{batteryText(specs) && `, ${batteryText(specs)}`}
                </span>
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link viewTransition to={`/bike/${bike.id}`} className={button.primary}>
                  View this bike <LuArrowRight aria-hidden />
                </Link>
                <Link viewTransition to="/category/all" className={`${textLink} inline-flex min-h-11 items-center`}>
                  Browse all {bikes.length}
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mx-auto w-full max-w-400 px-4 pt-6 pb-5 sm:px-8">
        <div className="relative">
          <input
            type="range"
            min={0}
            max={Math.max(0, bikes.length - 1)}
            step={1}
            value={index}
            onChange={change}
            onPointerDown={preload}
            onPointerEnter={preload}
            onFocus={preload}
            disabled={!bikes.length}
            aria-label="Throttle: choose a bike by power"
            aria-valuetext={specs ? `${specs.kw} kW, ${specs.model}` : undefined}
            style={{ "--steps": bikes.length || 1 }}
            className="throttle peer absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
          <PowerRamp
            bikes={bikes}
            activeId={bike?.id}
            className="h-20 rounded-sm outline-offset-4 outline-ink peer-focus-visible:outline-3 sm:h-28"
          />
        </div>
        <div className="mt-2.5 flex items-baseline justify-between gap-4 border-t-3 border-ink pt-2.5 text-sm font-semibold sm:text-base">
          <span>Drag to add power</span>
          <span className="text-right">
            {group.label}, {group.range.toLowerCase().replace("kw", "kW")}
          </span>
        </div>
      </div>
    </section>
  );
}

function Classes({ bikes }) {
  return (
    <section aria-labelledby="classes-heading">
      <div className="bg-white">
        <h2 id="classes-heading" className="display mx-auto max-w-400 px-4 pt-20 pb-10 text-[clamp(3rem,7vw,6.5rem)] sm:px-8 lg:pt-28">
          Pick your power
        </h2>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-4">
        {POWER_CLASSES.map((c) => {
          const inClass = bikes.filter((b) => powerClass(parseBike(b.name).kw).key === c.key);
          if (!inClass.length) return null;
          const face = inClass.find((b) => b.isFeatured) ?? inClass.at(-1);
          const from = Math.min(...inClass.map((b) => b.price));
          return (
            <Link
              key={c.key}
              viewTransition
              to={`/category/all?power=${c.key}`}
              data-power={c.key}
              className="group relative flex min-h-112 flex-col overflow-hidden bg-(--tile) p-6 focus-visible:-outline-offset-6 sm:min-h-136 sm:p-8"
            >
              <h3 className="display text-6xl sm:text-7xl">{c.label}</h3>
              <p className="mt-3 text-lg font-semibold">{c.range}</p>
              <p className="mt-1 max-w-64 text-ink/85">{c.blurb}</p>
              <BikeCutout
                src={face.image}
                sizes="(min-width: 1280px) 30vw, (min-width: 640px) 55vw, 90vw"
                className="absolute bottom-20 left-[14%] h-[46%] w-auto max-w-none sm:h-[50%] transition-transform duration-700 ease-snap group-hover:-translate-x-[9%] motion-reduce:transform-none"
              />
              <p className="relative mt-auto flex items-center justify-between gap-3 font-semibold">
                <span>
                  {inClass.length} {inClass.length === 1 ? "bike" : "bikes"} from {formatPrice(from)}
                </span>
                <LuArrowRight size={22} aria-hidden className="transition-transform duration-300 group-hover:translate-x-1" />
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// Photos live in /public so the motor marker always lines up with the picture.
const DRIVE_ART = {
  hub: { src: "/drive-hub.webp", small: "/drive-hub-600.webp", width: 898, height: 563, x: 17, y: 73.5, size: 17 },
  mid: { src: "/drive-mid.webp", small: "/drive-mid-600.webp", width: 897, height: 517, x: 48, y: 69, size: 13 },
};

function Drives({ products }) {
  return (
    <section id="drives" className="scroll-mt-18 bg-white" aria-labelledby="drives-heading">
      <div className="mx-auto max-w-400 px-4 pt-20 pb-4 sm:px-8 lg:pt-28">
        <h2 id="drives-heading" className="display max-w-5xl text-[clamp(3rem,7vw,6.5rem)]">
          Where the motor sits changes everything
        </h2>
        <div className="mt-14 grid gap-x-16 gap-y-16 md:grid-cols-2">
          {Object.entries(DRIVES).map(([key, drive]) => {
            const art = DRIVE_ART[key];
            const count = products.filter((p) => p.category === key).length;
            return (
              <div key={key}>
                <div className="flex aspect-8/5 items-end">
                <div className="relative w-full">
                  <img src={art.src} srcSet={`${art.small} 600w, ${art.src} 898w`} sizes="(min-width: 768px) 45vw, 92vw" alt="" width={art.width} height={art.height} loading="lazy" className="h-auto w-full" />
                  <span
                    aria-hidden
                    className="absolute aspect-square -translate-1/2 rounded-full border-[clamp(4px,0.6vw,9px)] border-trail"
                    style={{ left: `${art.x}%`, top: `${art.y}%`, width: `${art.size}%` }}
                  >
                    <span className="absolute inset-0 rounded-full bg-trail/45 motion-safe:animate-ping" />
                  </span>
                </div>
                </div>
                <h3 className="display mt-8 text-5xl sm:text-6xl">{drive.label}</h3>
                <p className="mt-3 max-w-lg text-lg text-ink/85">{drive.blurb}</p>
                <Link viewTransition to={`/category/${key}`} className={`${textLink} mt-4 inline-flex min-h-11 items-center gap-2`}>
                  See {count ? `all ${count}` : "the"} {drive.label.toLowerCase()} bikes
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
