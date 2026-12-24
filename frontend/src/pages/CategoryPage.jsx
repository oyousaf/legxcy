import { useMemo, useState } from "react";
import { NavLink, useParams, useSearchParams } from "react-router";
import { LuChevronDown, LuSearch } from "react-icons/lu";
import { AnimatePresence, motion } from "motion/react";
import { DRIVES, POWER_CLASSES, parseBike, powerClass, sortBikes } from "../lib/bike";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { SORTS, useUIStore } from "../stores/useUIStore";
import { useProductStore } from "../stores/useProductStore";
import BikeCard from "../components/BikeCard";
import Seo from "../components/Seo";
import NotFoundPage from "./NotFoundPage";

const TABS = [
  { key: "all", label: "All drives" },
  { key: "mid", label: "Mid-drive" },
  { key: "hub", label: "Hub-drive" },
];

const control = "min-h-12 rounded-full border-2 border-ink bg-transparent text-base font-semibold";

export default function CategoryPage() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const { products, status } = useProductStore();
  const { sort: savedSort, setSort } = useUIStore();
  const [query, setQuery] = useState("");

  const sort = SORTS.some((s) => s.value === params.get("sort")) ? params.get("sort") : savedSort;
  const group = POWER_CLASSES.find((c) => c.key === params.get("power"));
  useGround(group?.key);

  const setParam = (key, value) =>
    setParams(
      (prev) => {
        if (value) prev.set(key, value);
        else prev.delete(key);
        return prev;
      },
      { replace: true, preventScrollReset: true }
    );

  const changeSort = (value) => {
    setSort(value);
    if (params.has("sort")) setParam("sort", null);
  };

  const inDrive = useMemo(() => products.filter((p) => category === "all" || p.category === category), [products, category]);

  const bikes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortBikes(
      inDrive.filter((p) => (!group || powerClass(parseBike(p.name).kw).key === group.key) && (!q || p.name.toLowerCase().includes(q))),
      sort
    );
  }, [inDrive, group, sort, query]);

  if (!TABS.some((t) => t.key === category)) return <NotFoundPage />;

  const drive = DRIVES[category];
  const title = [group?.label, drive ? `${drive.label} bikes` : group ? "bikes" : "All bikes"].filter(Boolean).join(" ");
  const ready = status === "ready";

  return (
    <>
      <Seo
        title={title}
        description={drive ? drive.blurb : "Every electric dirt bike, pit bike and e-moto we stock, ranked by power and priced in pounds."}
        path={`/category/${category}`}
      />
      <section className="mx-auto max-w-400 px-4 pt-8 pb-8 sm:px-8 lg:pt-12">
        <h1 className="display text-[clamp(3.75rem,11vw,10rem)]">{title}</h1>
        <p className="mt-4 max-w-xl text-lg" aria-live="polite">
          {!ready
            ? "Loading bikes…"
            : `${bikes.length} ${bikes.length === 1 ? "bike" : "bikes"}${group ? `, ${group.range.toLowerCase().replace("kw", "kW")}` : ""}.${drive ? ` ${drive.blurb}` : ""}`}
        </p>

        <fieldset className="-mx-4 mt-8 flex min-w-0 gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <legend className="sr-only">Power</legend>
          {[{ key: null, label: "Any power" }, ...POWER_CLASSES].map((c) => (
            <label
              key={c.label}
              data-power={c.key ?? undefined}
              className={`${control} relative flex shrink-0 cursor-pointer items-center gap-2.5 px-5 whitespace-nowrap transition-colors hover:bg-white/45 has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink`}
            >
              <input
                type="radio"
                name="power"
                className="sr-only"
                checked={(group?.key ?? null) === c.key}
                onChange={() => setParam("power", c.key)}
              />
              {c.key && <span aria-hidden className="size-4 rounded-full border-2 border-white bg-(--tile)" />}
              {c.label}
            </label>
          ))}
        </fieldset>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[auto_minmax(0,22rem)_auto] lg:justify-start">
          <nav aria-label="Drive type" className={`${control} grid grid-cols-3 overflow-hidden sm:col-span-2 lg:col-span-1`}>
            {TABS.map((t) => (
              <NavLink
                key={t.key}
                to={{ pathname: `/category/${t.key}`, search: params.toString() }}
                preventScrollReset
                className={({ isActive }) =>
                  `flex items-center justify-center px-3 whitespace-nowrap transition-colors focus-visible:-outline-offset-3 sm:px-5 ${isActive ? "bg-ink text-white focus-visible:outline-white" : "hover:bg-white/45"}`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>

          <div className="relative">
            <LuSearch size={20} className="pointer-events-none absolute top-1/2 left-4.5 -translate-y-1/2" aria-hidden />
            <label htmlFor="bike-search" className="sr-only">Search bikes</label>
            <input
              id="bike-search"
              type="search"
              placeholder="Search bikes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${control} w-full pr-4 pl-12 transition-colors placeholder:text-ink/80 focus:bg-white focus:outline-hidden`}
            />
          </div>

          <div className="relative">
            <label htmlFor="bike-sort" className="sr-only">Sort bikes</label>
            <select
              id="bike-sort"
              value={sort}
              onChange={(e) => changeSort(e.target.value)}
              className={`${control} w-full cursor-pointer appearance-none pr-12 pl-5 transition-colors hover:bg-white/45 *:bg-white *:text-ink`}
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <LuChevronDown size={20} className="pointer-events-none absolute top-1/2 right-4.5 -translate-y-1/2" aria-hidden />
          </div>
        </div>
      </section>

      {!ready ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="aspect-3/4 animate-pulse bg-white/25" style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </div>
      ) : bikes.length === 0 ? (
        <div className="mx-auto max-w-400 px-4 py-20 sm:px-8">
          <p className="text-2xl font-semibold">No bikes match that.</p>
          <button
            type="button"
            className={`${button.primary} mt-6`}
            onClick={() => {
              setQuery("");
              setParam("power", null);
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence initial={false} mode="popLayout">
            {bikes.map((p, i) => (
              <motion.div
                key={p.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.2, 0.9, 0.1, 1] }}
              >
                <BikeCard heading="h2" product={p} priority={i < 4} alt={i % 2 === 1} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
