import { useEffect, useState } from "react";
import { supabase } from "./supabase";

const orderLines = (products) => (typeof products === "string" ? JSON.parse(products) : products) ?? [];

async function load() {
  const results = await Promise.all([
    supabase.from("profiles").select("id, name, email, role, createdAt").order("createdAt", { ascending: false }),
    supabase.from("orders").select("*").order("createdAt", { ascending: false }),
    supabase.from("cart_items").select("userId, productId, quantity, updatedAt"),
    supabase.from("coupons").select("code, discountPercentage, expirationDate, userId").eq("isActive", true),
  ]);
  const failed = results.find((r) => r.error);
  if (failed) throw failed.error;
  const [profiles, orders, carts, vouchers] = results.map((r) => r.data);

  const accounts = profiles.map((p) => ({
    ...p,
    label: p.name.trim() || p.email || "No name",
    orders: [],
    spent: 0,
    cart: carts.filter((c) => c.userId === p.id),
    voucher: vouchers.find((v) => v.userId === p.id && new Date(v.expirationDate) > new Date()),
  }));
  const byId = new Map(accounts.map((a) => [a.id, a]));

  const fullOrders = orders.map((o) => {
    const account = byId.get(o.userId);
    const order = {
      ...o,
      number: o.id.slice(0, 8).toUpperCase(),
      totalAmount: Number(o.totalAmount) || 0,
      lines: orderLines(o.products),
      account,
    };
    if (account) {
      account.orders.push(order);
      account.spent += order.totalAmount;
    }
    return order;
  });
  return { accounts, orders: fullOrders };
}

// Everything the dashboard shows about customers, joined up once per visit.
export function useAdminData() {
  const [state, setState] = useState({ data: null, error: null });

  useEffect(() => {
    let current = true;
    load().then(
      (data) => current && setState({ data, error: null }),
      (error) => current && setState({ data: null, error: error.message })
    );
    return () => { current = false; };
  }, []);

  return state;
}
