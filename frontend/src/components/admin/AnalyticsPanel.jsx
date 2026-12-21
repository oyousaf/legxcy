import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "../../lib/supabase";
import { formatPrice } from "../../lib/bike";
import Loader from "../Loader";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export default function AnalyticsPanel() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      const [users, products, orders] = await Promise.all([
        supabase.from("profiles").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("totalAmount, createdAt").order("createdAt"),
      ]);
      const failed = [users, products, orders].find((r) => r.error);
      if (failed) return setError(failed.error.message);

      const byDay = new Map();
      for (const o of orders.data) {
        const key = o.createdAt.slice(0, 10);
        byDay.set(key, (byDay.get(key) ?? 0) + (o.totalAmount ?? 0));
      }
      setData({
        users: users.count ?? 0,
        products: products.count ?? 0,
        orders: orders.data.length,
        revenue: orders.data.reduce((sum, o) => sum + (o.totalAmount ?? 0), 0),
        daily: [...byDay].map(([date, revenue]) => ({ date, label: day.format(new Date(date)), revenue })),
      });
    })();
  }, []);

  if (error) return <p className="border border-signal/50 p-4 text-signal">Couldn&rsquo;t load analytics: {error}</p>;
  if (!data) return <Loader className="min-h-80" label="Loading analytics" />;

  const tiles = [
    ["Customers", data.users.toLocaleString("en-GB")],
    ["Bikes listed", data.products.toLocaleString("en-GB")],
    ["Orders", data.orders.toLocaleString("en-GB")],
    ["Revenue", formatPrice(data.revenue)],
  ];

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 border-t border-l border-ink-line lg:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div key={k} className="border-r border-b border-ink-line p-5">
            <dt className="font-mono text-xs tracking-wider text-bone/55 uppercase">{k}</dt>
            <dd className="mt-2 font-mono text-3xl font-semibold tabular">{v}</dd>
          </div>
        ))}
      </dl>

      <figure className="border border-ink-line p-5">
        <figcaption className="mb-4 font-mono text-xs tracking-wider text-bone/55 uppercase">Revenue by day</figcaption>
        {data.daily.length === 0 ? (
          <p className="py-16 text-center text-bone/60">No orders yet.</p>
        ) : (
          <>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                  <CartesianGrid vertical={false} stroke="var(--color-ink-line)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--color-bone)", opacity: 0.6, fontSize: 12 }} />
                  <YAxis tickLine={false} axisLine={false} width={64} tickFormatter={(v) => formatPrice(v)} tick={{ fill: "var(--color-bone)", opacity: 0.6, fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: "var(--color-ink-raised)" }}
                    formatter={(v) => [formatPrice(v, { pence: true }), "Revenue"]}
                    contentStyle={{ background: "var(--color-ink-deep)", border: "1px solid var(--color-ink-line)", borderRadius: 2 }}
                    labelStyle={{ color: "var(--color-bone)" }}
                    itemStyle={{ color: "var(--color-bone)" }}
                  />
                  <Bar dataKey="revenue" fill="var(--color-volt)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <details className="mt-4">
              <summary className="min-h-11 cursor-pointer content-center text-sm text-bone/70 hover:text-volt">Show as table</summary>
              <table className="mt-2 w-full font-mono text-sm">
                <thead>
                  <tr className="border-b border-ink-line text-left text-xs text-bone/55 uppercase">
                    <th className="py-2 font-normal">Date</th>
                    <th className="py-2 text-right font-normal">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.daily.map((d) => (
                    <tr key={d.date} className="border-b border-ink-line">
                      <td className="py-2">{d.date}</td>
                      <td className="py-2 text-right tabular">{formatPrice(d.revenue, { pence: true })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </figure>
    </div>
  );
}
