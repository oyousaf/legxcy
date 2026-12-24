import { useMemo, useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import toast from "react-hot-toast";
import { formatPrice, parseBike } from "../../lib/bike";
import { formatDate, formatDateTime } from "../../lib/dates";
import { field, textLink } from "../../lib/ui";
import { useProductStore } from "../../stores/useProductStore";
import { Facts, Thumb } from "./parts";

const bikeName = (bike) => (bike ? parseBike(bike.name).model : "Bike no longer listed");

function useBikesById() {
  const products = useProductStore((s) => s.products);
  return useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
}

export function OrderList({ orders, onOpen }) {
  const bikes = useBikesById();
  return (
    <ul className="divide-y divide-bone/15 overflow-hidden rounded-2xl bg-panel">
      {orders.map((o) => (
        <li key={o.id}>
          <button
            type="button"
            onClick={() => onOpen({ order: o.id })}
            className="group grid w-full grid-cols-[4.5rem_1fr_auto] items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-ink-soft focus-visible:-outline-offset-3 sm:grid-cols-[6rem_1fr_auto_auto] sm:gap-6 sm:px-7"
          >
            <Thumb bike={bikes.get(o.lines[0]?.id)} />
            <span className="min-w-0">
              {o.lines.map((l, i) => (
                <span key={`${l.id}-${i}`} className="block font-semibold">
                  {bikeName(bikes.get(l.id))}
                  {l.quantity > 1 && ` ×\u00a0${l.quantity}`}
                </span>
              ))}
              <span className="mt-0.5 block text-sm wrap-break-word text-bone/80">
                {o.account?.label ?? "Deleted account"}, {formatDate(o.createdAt)}
              </span>
            </span>
            <span className="text-lg font-bold tabular">{formatPrice(o.totalAmount)}</span>
            <LuChevronRight aria-hidden className="hidden transition-transform duration-200 ease-snap group-hover:translate-x-1 sm:block" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function Orders({ data, onOpen }) {
  const bikes = useBikesById();
  const [query, setQuery] = useState("");
  const list = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    if (!q) return data.orders;
    return data.orders.filter((o) =>
      [o.number, o.account?.name, o.account?.email, ...o.lines.map((l) => bikes.get(l.id)?.name)]
        .some((text) => text?.toLowerCase().includes(q))
    );
  }, [data.orders, bikes, query]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="w-full sm:w-88">
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <input id="order-search" type="search" placeholder="Bike, customer or order number" value={query} onChange={(e) => setQuery(e.target.value)} className={`${field} bg-bone!`} />
        </div>
        <p className="text-bone/80" aria-live="polite">{list.length} {list.length === 1 ? "order" : "orders"}</p>
      </div>
      {list.length ? (
        <OrderList orders={list} onOpen={onOpen} />
      ) : (
        <p className="rounded-2xl bg-panel p-7 text-bone/80">{data.orders.length ? "No orders match that." : "No orders yet."}</p>
      )}
    </>
  );
}

export function OrderDetails({ order, onOpen }) {
  const bikes = useBikesById();
  const subtotal = order.lines.reduce((sum, l) => sum + (Number(l.price) || 0) * l.quantity, 0);
  const discount = subtotal - order.totalAmount;

  const copyReference = async () => {
    try {
      await navigator.clipboard.writeText(order.stripeSessionId);
      toast.success("Stripe reference copied");
    } catch {
      toast.error("Couldn't copy the reference");
    }
  };

  return (
    <div className="space-y-7">
      <Facts items={[["Placed", formatDateTime(order.createdAt)], ["Bikes", order.lines.reduce((n, l) => n + l.quantity, 0)], ["Total paid", formatPrice(order.totalAmount, { pence: true })]]} />

      <section aria-label="Bikes ordered">
        <ul className="divide-y divide-ink/15 border-y border-ink/15">
          {order.lines.map((l, i) => {
            const bike = bikes.get(l.id);
            return (
              <li key={`${l.id}-${i}`} className="grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-3">
                <Thumb bike={bike} />
                <div>
                  <p className="font-semibold">{bikeName(bike)}</p>
                  <p className="text-sm text-ink/80 tabular">{l.quantity} × {formatPrice(l.price)}</p>
                </div>
                <p className="font-semibold tabular">{formatPrice(l.price * l.quantity)}</p>
              </li>
            );
          })}
        </ul>
        {discount > 0.005 && (
          <p className="flex justify-between pt-3 tabular">
            <span>Discount</span>
            <span>−{formatPrice(discount, { pence: true })}</span>
          </p>
        )}
        <p className="flex justify-between pt-3 text-xl font-bold tabular">
          <span>Total</span>
          <span>{formatPrice(order.totalAmount, { pence: true })}</span>
        </p>
      </section>

      <section>
        <h3 className="mb-1 text-lg font-bold">Customer</h3>
        {order.account ? (
          <>
            <button type="button" onClick={() => onOpen({ account: order.account.id })} className={`${textLink} min-h-11 text-left wrap-break-word`}>
              {order.account.label}
            </button>
            {order.account.name.trim() && <p className="wrap-break-word text-ink/80">{order.account.email || "No email saved"}</p>}
          </>
        ) : (
          <p className="text-ink/80">This account has been deleted.</p>
        )}
      </section>

      {order.stripeSessionId && (
        <section>
          <h3 className="mb-1 text-lg font-bold">Stripe reference</h3>
          <p className="text-sm break-all text-ink/80">{order.stripeSessionId}</p>
          <button type="button" onClick={copyReference} className={`${textLink} min-h-11`}>Copy</button>
        </section>
      )}
    </div>
  );
}
