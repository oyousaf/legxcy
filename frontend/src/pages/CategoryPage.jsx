import { useMemo, useState } from "react";
import { NavLink, useParams, useSearchParams } from "react-router";
import { LuSearch } from "react-icons/lu";
import { AnimatePresence, motion } from "motion/react";
import { DRIVES, sortBikes } from "../lib/bike";
import { eyebrow, field } from "../lib/ui";
import { SORTS, useUIStore } from "../stores/useUIStore";
import { useProductStore } from "../stores/useProductStore";
import BikeCard from "../components/BikeCard";
import Seo from "../components/Seo";
import NotFoundPage from "./NotFoundPage";

const TABS = [
  { key: "all", label: "All" },
  { key: "mid", label: "Mid drive" },
  { key: "hub", label: "Hub drive" },
];

export default function CategoryPage() {
  const { category } = useParams();
  const [params, setParams] = useSearchParams();
  const { products, status } = useProductStore();
  const { sort: savedSort, setSort } = useUIStore();
  const [query, setQuery] = useState("");

  const sort = SORTS.some((s) => s.value === params.get("sort")) ? params.get("sort") : savedSort;
  const changeSort = (value) => {
    setSort(value);
    if (params.has("sort")) setParams({}, { replace: true });
  };

  const bikes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const inCategory = products.filter(
      (p) => (category === "all" || p.category === category) && (!q || p.name.toLowerCase().includes(q))
    );
    return sortBikes(inCategory, sort);
  }, [products, category, sort, query]);

  if (!TABS.some((t) => t.key === category)) return <NotFoundPage />;

  const drive = DRIVES[category];
  const title = drive ? `${drive.label} machines` : "All machines";

  return (
    <>
      <Seo
        title={title}
        description={drive ? drive.blurb : "Every electric dirt bike, pit bike and e-moto we stock, ranked by power and priced in pounds."}
        path={`/category/${category}`}
      />
      <section className="border-b border-ink-line">
        <div className="mx-auto max-w-360 px-4 pt-14 pb-10 sm:px-8">
          <p className={eyebrow}>{status === "ready" ? `${bikes.length} machines` : "Loading"}</p>
          <h1 className="display mt-4 text-[clamp(3.75rem,10vw,8.5rem)]">{title}</h1>
          {drive && <p className="mt-5 max-w-xl text-lg text-bone/70">{drive.blurb}</p>}
        </div>
      </section>

      <div className="sticky top-16 z-30 border-b border-ink-line bg-ink/90 backdrop-blur-lg">
        <div className="mx-auto grid max-w-360 gap-3 px-4 py-3 sm:px-8 md:grid-cols-[auto_minmax(0,1fr)] lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
          <nav aria-label="Drive type" className="grid grid-cols-3 border border-ink-line">
            {TABS.map((t) => (
              <NavLink viewTransition
                key={t.key}
                to={`/category/${t.key}`}
                className={({ isActive }) =>
                  `flex min-h-11 items-center justify-center px-4 font-mono text-xs tracking-wider whitespace-nowrap uppercase transition-colors not-last:border-r not-last:border-ink-line ${
                    isActive ? "bg-volt font-bold text-ink" : "text-bone/70 hover:bg-ink-raised hover:text-bone"
                  }`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>

          <div className="relative lg:max-w-sm">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-bone/45" aria-hidden />
            <label htmlFor="bike-search" className="sr-only">Search machines</label>
            <input
              id="bike-search"
              type="search"
              placeholder="Search machines"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${field} pl-10 font-mono text-sm`}
            />
          </div>

          <fieldset className="flex min-w-0 border border-ink-line md:col-span-2 lg:col-span-1">
            <legend className="sr-only">Sort machines</legend>
            <span aria-hidden className="hidden items-center border-r border-ink-line px-3 font-mono text-[0.6875rem] tracking-[0.18em] text-bone/45 uppercase sm:flex">
              Sort
            </span>
            {SORTS.map((s) => (
              <label
                key={s.value}
                title={s.label}
                className="flex min-h-11 flex-1 cursor-pointer items-center justify-center px-2.5 font-mono text-xs tracking-wider whitespace-nowrap text-bone/70 uppercase transition-colors not-last:border-r not-last:border-ink-line hover:bg-ink-raised hover:text-bone has-checked:bg-bone has-checked:font-bold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-volt sm:px-3.5"
              >
                <input
                  type="radio"
                  name="bike-sort"
                  value={s.value}
                  checked={sort === s.value}
                  onChange={() => changeSort(s.value)}
                  className="sr-only"
                />
                <span aria-hidden>{s.short}</span>
                <span className="sr-only">{s.label}</span>
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <div className="mx-auto max-w-360 px-4 py-10 sm:px-8">
        {status !== "ready" ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden>
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="aspect-3/4 animate-pulse border border-ink-line bg-ink-deep/60" />
            ))}
          </div>
        ) : bikes.length === 0 ? (
          <p className="py-24 text-center text-lg text-bone/60">Nothing matches “{query}”.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence initial={false} mode="popLayout">
              {bikes.map((p, i) => (
                <motion.div
                  key={p.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.4, ease: [0.2, 0.9, 0.1, 1] }}
                  className="flex *:flex-1"
                >
                  <BikeCard product={p} priority={i < 4} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </>
  );
}
