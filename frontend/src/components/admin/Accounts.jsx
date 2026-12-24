import { useMemo, useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import { formatPrice, parseBike } from "../../lib/bike";
import { formatDate } from "../../lib/dates";
import { field, textLink } from "../../lib/ui";
import { useProductStore } from "../../stores/useProductStore";
import { Facts, FilterPills, Thumb } from "./parts";

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "ordered", label: "Has ordered", test: (a) => a.orders.length > 0 },
  { key: "cart", label: "Bike in cart", test: (a) => a.cart.length > 0 },
];

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function Accounts({ data, onOpen }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const { test } = FILTERS.find((f) => f.key === filter);
    return data.accounts.filter((a) => test(a) && (!q || `${a.name} ${a.email}`.toLowerCase().includes(q)));
  }, [data.accounts, query, filter]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="w-full sm:w-72">
          <label htmlFor="account-search" className="sr-only">Search accounts</label>
          <input id="account-search" type="search" placeholder="Name or email" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} bg-bone!`} />
        </div>
        <FilterPills label="Show accounts" options={FILTERS} value={filter} onChange={setFilter} />
        <p className="text-bone/80 sm:ml-auto" aria-live="polite">{plural(list.length, "account")}</p>
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl bg-panel p-7 text-bone/80">No accounts match that.</p>
      ) : (
        <ul className="divide-y divide-bone/15 overflow-hidden rounded-2xl bg-panel">
          {list.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => onOpen({ account: a.id })}
                className="group grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 px-4 py-4 text-left transition-colors hover:bg-ink-soft focus-visible:-outline-offset-3 sm:px-7 lg:grid-cols-[2fr_1fr_1fr_6rem_auto]"
              >
                <span className="min-w-0">
                  <span className="block truncate text-lg font-semibold">
                    {a.label}
                    {a.role === "admin" && <span className="ml-3 rounded-full bg-bone px-2.5 py-0.5 text-sm text-ink">Admin</span>}
                  </span>
                  <span className="block truncate text-sm text-bone/80">
                    {a.name.trim() && a.email ? `${a.email}, joined ` : "Joined "}
                    {formatDate(a.createdAt)}
                  </span>
                  {(a.orders.length > 0 || a.cart.length > 0) && (
                    <span className="block text-sm font-semibold lg:hidden">
                      {[a.orders.length && plural(a.orders.length, "order"), a.cart.length && `${plural(a.cart.length, "bike")} in cart`].filter(Boolean).join(", ")}
                    </span>
                  )}
                </span>
                <span className="hidden lg:block">{a.orders.length ? plural(a.orders.length, "order") : <span className="text-bone/80">No orders</span>}</span>
                <span className="hidden lg:block">{a.cart.length > 0 && `${plural(a.cart.length, "bike")} in cart`}</span>
                <span className="text-right text-lg font-bold tabular">{a.spent > 0 && formatPrice(a.spent)}</span>
                <LuChevronRight aria-hidden className="hidden transition-transform duration-200 ease-snap group-hover:translate-x-1 lg:block" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function AccountDetails({ account, onOpen }) {
  const products = useProductStore((s) => s.products);
  const bikes = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  return (
    <div className="space-y-7">
      <div>
        {(account.name.trim() || !account.email) && <p className="text-xl font-bold wrap-break-word">{account.label}</p>}
        {account.email && (
          <a href={`mailto:${account.email}`} className={`${textLink} inline-flex min-h-11 items-center break-all`}>
            {account.email}
          </a>
        )}
      </div>

      <Facts
        items={[
          ["Joined", formatDate(account.createdAt)],
          ["Account type", account.role === "admin" ? "Admin" : "Customer"],
          ["Orders", account.orders.length],
          ["Total spent", formatPrice(account.spent)],
          ["Last order", account.orders.length ? formatDate(account.orders[0].createdAt) : "None yet"],
          ["Voucher", account.voucher ? `${account.voucher.code}, ${account.voucher.discountPercentage}% off` : "None"],
        ]}
      />

      <section>
        <h3 className="mb-2 text-lg font-bold">Orders</h3>
        {account.orders.length === 0 ? (
          <p className="text-ink/80">Nothing ordered yet.</p>
        ) : (
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {account.orders.map((o) => (
              <li key={o.id}>
                <button type="button" onClick={() => onOpen({ order: o.id })} className="flex min-h-14 w-full items-center justify-between gap-4 py-2 text-left decoration-2 underline-offset-4 hover:underline">
                  <span>
                    <span className="font-semibold">#{o.number}</span>
                    <span className="ml-3 text-ink/80">{formatDate(o.createdAt)}</span>
                  </span>
                  <span className="font-semibold tabular">{formatPrice(o.totalAmount)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-lg font-bold">In their cart</h3>
        {account.cart.length === 0 ? (
          <p className="text-ink/80">Empty.</p>
        ) : (
          <ul className="divide-y divide-ink/15 border-y border-ink/15">
            {account.cart.map((c) => {
              const bike = bikes.get(c.productId);
              return (
                <li key={c.productId} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-3">
                  <Thumb bike={bike} />
                  <div>
                    <p className="font-semibold">{bike ? parseBike(bike.name).model : "Bike no longer listed"}{c.quantity > 1 && ` ×\u00a0${c.quantity}`}</p>
                    <p className="text-sm text-ink/80">Last changed {formatDate(c.updatedAt)}</p>
                  </div>
                  {bike && <p className="font-semibold tabular">{formatPrice(bike.price * c.quantity)}</p>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
