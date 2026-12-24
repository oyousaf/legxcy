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

  if (error) return <p className="rounded-lg bg-alarm p-4 text-white">Couldn&rsquo;t load analytics: {error}</p>;
  if (!data) return <Loader className="min-h-80" label="Loading analytics" />;

  const tiles = [
    ["Customers", data.users.toLocaleString("en-GB")],
    ["Bikes listed", data.products.toLocaleString("en-GB")],
    ["Orders", data.orders.toLocaleString("en-GB")],
    ["Revenue", formatPrice(data.revenue)],
  ];

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        {tiles.map(([k, v]) => (
          <div key={k} className="flex flex-col">
            <dt className="font-semibold">{k}</dt>
            <dd className="display mt-1 text-6xl tabular">{v}</dd>
          </div>
        ))}
      </dl>

      <figure className="pt-4">
        <figcaption className="mb-4 text-lg font-bold">Revenue by day</figcaption>
        {data.daily.length === 0 ? (
          <p className="py-16 text-center text-ink/75">No orders yet.</p>
        ) : (
          <>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.daily} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                  <CartesianGrid vertical={false} stroke="rgb(0 33 30 / 0.15)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "var(--color-ink)", fontSize: 13 }} />
                  <YAxis tickLine={false} axisLine={false} width={64} tickFormatter={(v) => formatPrice(v)} tick={{ fill: "var(--color-ink)", fontSize: 13 }} />
                  <Tooltip
                    cursor={{ fill: "rgb(0 33 30 / 0.08)" }}
                    formatter={(v) => [formatPrice(v, { pence: true }), "Revenue"]}
                    contentStyle={{ background: "var(--color-ink)", border: 0, borderRadius: 8 }}
                    labelStyle={{ color: "#ffffff" }}
                    itemStyle={{ color: "#ffffff" }}
                  />
                  <Bar dataKey="revenue" fill="var(--color-send)" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <details className="mt-4">
              <summary className="min-h-11 cursor-pointer content-center font-semibold">Show as table</summary>
              <table className="mt-2 w-full">
                <thead>
                  <tr className="border-b-2 border-ink text-left">
                    <th className="py-2 font-semibold">Date</th>
                    <th className="py-2 text-right font-semibold">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.daily.map((d) => (
                    <tr key={d.date} className="border-b border-ink/15">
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
