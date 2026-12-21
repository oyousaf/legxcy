import { useMemo, useState } from "react";
import { NavLink, useParams, useSearchParams } from "react-router";
import { LuSearch } from "react-icons/lu";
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
          <h1 className="display mt-4 text-[clamp(2.75rem,7vw,6rem)]">{title}</h1>
          {drive && <p className="mt-5 max-w-xl text-lg text-bone/70">{drive.blurb}</p>}
        </div>
      </section>

      <div className="sticky top-16 z-30 border-b border-ink-line bg-ink/90 backdrop-blur-lg">
        <div className="mx-auto flex max-w-360 flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <nav aria-label="Drive type" className="flex border border-ink-line">
            {TABS.map((t) => (
              <NavLink
                key={t.key}
                to={`/category/${t.key}`}
                className={({ isActive }) =>
                  `flex min-h-10 items-center px-4 font-mono text-xs tracking-wider uppercase transition-colors not-last:border-r not-last:border-ink-line ${
                    isActive ? "bg-volt font-bold text-ink" : "text-bone/70 hover:text-bone"
                  }`
                }
              >
                {t.label}
              </NavLink>
            ))}
          </nav>

          <div className="relative min-w-48 flex-1 sm:max-w-xs">
            <LuSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-bone/45" aria-hidden />
            <label htmlFor="bike-search" className="sr-only">Search machines</label>
            <input
              id="bike-search"
              type="search"
              placeholder="Search machines"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={`${field} min-h-10 py-2 pl-9`}
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <label htmlFor="bike-sort" className="font-mono text-xs tracking-wider text-bone/55 uppercase">Sort</label>
            <select id="bike-sort" value={sort} onChange={(e) => changeSort(e.target.value)} className={`${field} min-h-10 w-auto py-2`}>
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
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
            {bikes.map((p, i) => (
              <BikeCard key={p.id} product={p} priority={i < 4} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
