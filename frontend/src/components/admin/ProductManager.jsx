import { useMemo, useState } from "react";
import { LuPencil, LuTrash2, LuStar } from "react-icons/lu";
import { DRIVES, formatPrice, sortBikes } from "../../lib/bike";
import { button, field } from "../../lib/ui";
import { useProductStore } from "../../stores/useProductStore";
import Dialog from "../Dialog";
import BikeForm from "./BikeForm";

export default function ProductManager() {
  const { products, updateProduct, deleteProduct } = useProductStore();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortBikes(products.filter((p) => !q || p.name.toLowerCase().includes(q)), "az");
  }, [products, query]);

  const iconButton = "grid size-11 place-items-center text-bone/70 hover:bg-ink-raised hover:text-volt";

  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-4">
        <label htmlFor="admin-search" className="sr-only">Search bikes</label>
        <input id="admin-search" type="search" placeholder="Search bikes" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} max-w-xs`} />
        <p className="font-mono text-xs text-bone/55 uppercase">{list.length} bikes</p>
      </div>

      <ul className="border-t border-ink-line">
        {list.map((p) => (
          <li key={p.id} className="grid grid-cols-[4rem_1fr_auto] items-center gap-4 border-b border-ink-line py-3">
            <div className="aspect-square bg-bone">
              <img src={p.image} alt="" loading="lazy" className="size-full object-contain mix-blend-multiply" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="font-mono text-xs text-bone/55 uppercase">
                {DRIVES[p.category]?.label} · <span className="tabular">{formatPrice(p.price)}</span>
              </p>
            </div>
            <div className="flex items-center">
              <button
                type="button"
                className={`${iconButton} ${p.isFeatured ? "text-volt" : ""}`}
                aria-pressed={p.isFeatured}
                aria-label={`Feature ${p.name} on the home page`}
                title={p.isFeatured ? "Featured" : "Not featured"}
                onClick={() => updateProduct(p.id, { isFeatured: !p.isFeatured })}
              >
                <LuStar fill={p.isFeatured ? "currentColor" : "none"} aria-hidden />
              </button>
              <button type="button" className={iconButton} aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}>
                <LuPencil aria-hidden />
              </button>
              <button type="button" className={`${iconButton} hover:text-signal`} aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}>
                <LuTrash2 aria-hidden />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {editing && (
        <Dialog title="Edit bike" onClose={() => setEditing(null)} width="max-w-2xl">
          <BikeForm product={editing} onDone={() => setEditing(null)} />
        </Dialog>
      )}

      {deleting && (
        <Dialog title="Delete bike?" onClose={() => setDeleting(null)}>
          <p className="text-bone/80">
            <strong className="text-bone">{deleting.name}</strong> will be removed from the shop. This can&rsquo;t be undone.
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
