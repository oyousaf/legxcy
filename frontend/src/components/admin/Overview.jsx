import { useMemo } from "react";
import { Link } from "react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatPrice, parseBike, POWER_CLASSES, powerClass, sortBikes } from "../../lib/bike";
import { useProductStore } from "../../stores/useProductStore";
import BikeCutout from "../BikeCutout";
import { OrderList } from "./Orders";

const DAY = 864e5;
const SHOWN = 5;
const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });

// Quiet days and months are kept as empty slots, so the gaps between orders are
// real. Anything longer than about six weeks is grouped by month.
function revenueOverTime(orders) {
  if (!orders.length) return { unit: "day", points: [] };
  const first = new Date(orders.at(-1).createdAt);
  const last = new Date(orders[0].createdAt);
  const monthly = last - first > 45 * DAY;
  const keyLength = monthly ? 7 : 10;
  const totals = new Map();
  for (const o of orders) {
    const key = new Date(o.createdAt).toISOString().slice(0, keyLength);
    totals.set(key, (totals.get(key) ?? 0) + o.totalAmount);
  }

  const points = [];
  const at = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), monthly ? 1 : first.getUTCDate()));
  while (at <= last) {
    const key = at.toISOString().slice(0, keyLength);
    points.push({ key, label: (monthly ? monthLabel : dayLabel).format(at), revenue: totals.get(key) ?? 0 });
    if (monthly) at.setUTCMonth(at.getUTCMonth() + 1);
    else at.setUTCDate(at.getUTCDate() + 1);
  }
  return { unit: monthly ? "month" : "day", points };
}

export default function Overview({ data, onOpen, onTab }) {
  const revenue = data.orders.reduce((sum, o) => sum + o.totalAmount, 0);
  const customers = data.accounts.filter((a) => a.role !== "admin").length;
  const figures = [
    ["Orders", data.orders.length.toLocaleString("en-GB"), "orders"],
    ["Average order", data.orders.length ? formatPrice(revenue / data.orders.length) : "None yet"],
    ["Customers", customers.toLocaleString("en-GB"), "accounts"],
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      <div className="grid gap-4 lg:grid-cols-12">
        <Revenue orders={data.orders} total={revenue} />
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/15 lg:col-span-4 lg:grid-cols-1">
          {figures.map(([k, v, tab]) => (
            <div key={k} className="flex flex-col justify-end bg-ink p-5 first:col-span-2 sm:p-7 lg:first:col-span-1">
              <dt className="font-semibold text-white/80">{k}</dt>
              <dd className="mt-2 flex items-end justify-between gap-4">
                <span className="display text-5xl tabular sm:text-6xl">{v}</span>
                {tab && (
                  <button type="button" onClick={() => onTab(tab)} className="-my-2.5 min-h-11 font-semibold underline decoration-2 underline-offset-4 hover:decoration-4">
                    View<span className="sr-only"> {tab}</span>
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <LineUp />
      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading" className="display mb-5 text-5xl sm:text-6xl">Latest orders</h2>
        {data.orders.length === 0 ? (
          <p className="rounded-2xl bg-ink p-7 text-white/80">No orders yet.</p>
        ) : (
          <OrderList orders={data.orders.slice(0, SHOWN)} onOpen={onOpen} />
        )}
        {data.orders.length > SHOWN && (
          <button type="button" onClick={() => onTab("orders")} className="mt-4 min-h-11 font-semibold underline decoration-2 underline-offset-4 hover:decoration-4">
            View all {data.orders.length} orders
          </button>
        )}
      </section>
    </div>
  );
}

function Revenue({ orders, total }) {
  const { unit, points } = useMemo(() => revenueOverTime(orders), [orders]);
  const axisTick = { fill: "rgb(255 255 255 / 0.8)", fontSize: 13 };

  return (
    <figure className="min-w-0 rounded-2xl bg-ink p-5 sm:p-7 lg:col-span-8">
      <figcaption>
        <span className="font-semibold text-white/80">Revenue</span>
        <span className="display mt-2 block text-[clamp(4rem,9vw,7.5rem)] tabular">{formatPrice(total)}</span>
      </figcaption>
      {points.length === 0 ? (
        <p className="py-16 text-white/80">Sales will chart here after the first order.</p>
      ) : (
        <>
          <div className="mt-6 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(255 255 255 / 0.14)" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={24} tick={axisTick} />
                <YAxis tickLine={false} axisLine={false} width={64} tickFormatter={(v) => formatPrice(v)} tick={axisTick} />
                <Tooltip
                  cursor={{ fill: "rgb(255 255 255 / 0.1)" }}
                  formatter={(v) => [formatPrice(v, { pence: true }), "Revenue"]}
                  contentStyle={{ background: "#ffffff", border: 0, borderRadius: 8, fontWeight: 600 }}
                  labelStyle={{ color: "var(--color-ink)" }}
                  itemStyle={{ color: "var(--color-ink)" }}
                />
                <Bar dataKey="revenue" fill="var(--color-send)" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3">
            <summary className="min-h-11 w-fit cursor-pointer content-center font-semibold">Show as table</summary>
            <table className="mt-2 w-full">
              <thead>
                <tr className="border-b-2 border-white/40 text-left">
                  <th scope="col" className="py-2 font-semibold">{unit === "month" ? "Month" : "Day"}</th>
                  <th scope="col" className="py-2 text-right font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {points.filter((p) => p.revenue > 0).map((p) => (
                  <tr key={p.key} className="border-b border-white/15">
                    <td className="py-2">{p.label}</td>
                    <td className="py-2 text-right tabular">{formatPrice(p.revenue, { pence: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </figure>
  );
}

// The range at a glance: one tile per power class, fronted by its strongest bike.
function LineUp() {
  const products = useProductStore((s) => s.products);
  const classes = useMemo(
    () =>
      POWER_CLASSES.map((c) => {
        const bikes = sortBikes(products.filter((p) => powerClass(parseBike(p.name).kw).key === c.key), "power");
        const prices = bikes.map((b) => Number(b.price));
        return { ...c, bikes, from: Math.min(...prices), to: Math.max(...prices) };
      }),
    [products]
  );

  return (
    <section aria-labelledby="lineup-heading">
      <h2 id="lineup-heading" className="display text-5xl sm:text-6xl">Line-up</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {classes.map((c) => (
          <li key={c.key} data-power={c.key}>
            <Link
              to={`?tab=bikes&class=${c.key}`}
              preventScrollReset
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-(--tile) p-4 text-ink sm:p-5"
            >
              <span className="text-lg font-bold">{c.label}</span>
              <span className="text-sm font-semibold">{c.range}</span>
              <span className="relative mt-3 flex items-end">
                <span aria-hidden className="race-number text-[7rem] sm:text-[9rem]">{c.bikes.length}</span>
                <BikeCutout
                  src={c.bikes[0]?.image}
                  className="absolute inset-y-0 right-0 h-full w-4/5 object-right-bottom transition-transform duration-300 ease-snap group-hover:-translate-x-1.5"
                />
              </span>
              <span className="mt-4 font-semibold">
                {c.bikes.length} {c.bikes.length === 1 ? "bike" : "bikes"}
              </span>
              {c.bikes.length > 0 && (
                <span className="tabular">
                  {c.from === c.to ? formatPrice(c.from) : `${formatPrice(c.from)} to ${formatPrice(c.to)}`}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
