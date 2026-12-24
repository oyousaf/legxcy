import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { LuPencil, LuTrash2, LuStar } from "react-icons/lu";
import { batteryText, DRIVES, formatPrice, parseBike, POWER_CLASSES, powerClass, sortBikes } from "../../lib/bike";
import { button, field } from "../../lib/ui";
import { useProductStore } from "../../stores/useProductStore";
import Dialog from "../Dialog";
import BikeForm from "./BikeForm";
import { FilterPills, Thumb } from "./parts";

const FILTERS = [{ key: null, label: "All" }, ...POWER_CLASSES.map(({ key, label }) => ({ key, label, power: key }))];
const iconButton = "grid size-11 place-items-center rounded-full transition-colors hover:bg-bone hover:text-ink";

export default function ProductManager() {
  const { products, updateProduct, deleteProduct } = useProductStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const filter = POWER_CLASSES.find((c) => c.key === params.get("class"))?.key ?? null;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortBikes(
      products
        .map((p) => ({ ...p, spec: parseBike(p.name) }))
        .filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!filter || powerClass(p.spec.kw).key === filter)),
      "az"
    );
  }, [products, query, filter]);

  const setFilter = (key) =>
    setParams(key ? { tab: "bikes", class: key } : { tab: "bikes" }, { replace: true, preventScrollReset: true });

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="w-full sm:w-72">
          <label htmlFor="admin-search" className="sr-only">Search bikes</label>
          <input id="admin-search" type="search" placeholder="Search bikes" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} bg-bone!`} />
        </div>
        <FilterPills label="Power class" options={FILTERS} value={filter} onChange={setFilter} />
        <p className="text-bone/80 sm:ml-auto" aria-live="polite">{list.length} {list.length === 1 ? "bike" : "bikes"}</p>
      </div>

      {list.length === 0 ? (
        <p className="mt-5 rounded-2xl bg-panel p-7 text-bone/80">No bikes match that.</p>
      ) : (
        <ul className="mt-5 divide-y divide-bone/15 rounded-2xl bg-panel px-4 sm:px-7">
          {list.map((p) => (
            <li key={p.id} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-4 gap-y-2 py-4 sm:grid-cols-[6rem_1fr_auto] sm:gap-x-6 lg:grid-cols-[6rem_2fr_1fr_1fr_6rem_auto]">
              <Thumb bike={p} />
              <div className="min-w-0">
                <p className="text-lg font-semibold">{p.spec.model}</p>
                <p className="text-sm text-bone/80 tabular lg:hidden">
                  {[p.spec.kw && `${p.spec.kw} kW`, DRIVES[p.category]?.label, formatPrice(p.price)].filter(Boolean).join(", ")}
                </p>
              </div>
              <p className="hidden tabular lg:block">
                {p.spec.kw && <span className="font-semibold">{p.spec.kw} kW</span>}
                <span className="block text-sm text-bone/80">{batteryText(p.spec)}</span>
              </p>
              <p className="hidden text-bone/80 lg:block">{DRIVES[p.category]?.label}</p>
              <p className="hidden text-right text-lg font-bold tabular lg:block">{formatPrice(p.price)}</p>
              <div className="col-start-2 -ml-3 flex items-center sm:col-start-auto sm:ml-0">
                <button
                  type="button"
                  className={`${iconButton} ${p.isFeatured ? "text-starter" : ""}`}
                  aria-pressed={p.isFeatured}
                  aria-label={`Feature ${p.spec.model} on the home page`}
                  title={p.isFeatured ? "Featured" : "Not featured"}
                  onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
                >
                  <LuStar fill={p.isFeatured ? "currentColor" : "none"} aria-hidden />
                </button>
                <button type="button" className={iconButton} aria-label={`Edit ${p.spec.model}`} title="Edit" onClick={() => setEditing(p)}>
                  <LuPencil aria-hidden />
                </button>
                <button type="button" className={iconButton} aria-label={`Delete ${p.spec.model}`} title="Delete" onClick={() => setDeleting(p)}>
                  <LuTrash2 aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <Dialog title="Edit bike" onClose={() => setEditing(null)} width="max-w-2xl">
          <BikeForm product={editing} onDone={() => setEditing(null)} />
        </Dialog>
      )}

      {deleting && (
        <Dialog title="Delete bike?" onClose={() => setDeleting(null)}>
          <p className="text-ink/85">
            <strong>{deleting.name}</strong> will be removed from the shop. This can&rsquo;t be undone.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className={button.secondary} onClick={() => setDeleting(null)} autoFocus>Cancel</button>
            <button
              type="button"
              className={button.danger}
              onClick={async () => {
                await deleteProduct(deleting.id);
                setDeleting(null);
              }}
            >
              Delete
            </button>
          </div>
        </Dialog>
      )}
    </>
  );
}
