import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";
import { formatPrice } from "../lib/bike";
import { button, field, label } from "../lib/ui";
import { useUserStore } from "../stores/useUserStore";
import Dialog from "./Dialog";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default function ProfileDialog({ onClose }) {
  const { user, profile, updateProfile } = useUserStore();
  const [name, setName] = useState(profile?.name ?? "");
  const [email, setEmail] = useState(profile?.email || user?.email || "");
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    supabase
      .from("orders")
      .select("id, totalAmount, createdAt")
      .eq("userId", user.id)
      .order("createdAt", { ascending: false })
      .then(({ data, error }) => {
        if (error) toast.error("Could not load your orders");
        setOrders(data ?? []);
      });
  }, [user.id]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    if (email !== (profile?.email || user.email)) {
      const { error } = await supabase.auth.updateUser({ email });
      if (error) {
        setSaving(false);
        return toast.error(error.message || "Could not update email");
      }
    }
    await updateProfile({ name, email });
    setSaving(false);
  };

  return (
    <Dialog title="Your account" onClose={onClose}>
      <form onSubmit={save} className="space-y-4">
        <div>
          <label htmlFor="profile-name" className={label}>Name</label>
          <input id="profile-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="profile-email" className={label}>Email</label>
          <input id="profile-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <button type="submit" className={`${button.primary} w-full`} disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>

      <section className="mt-8" aria-labelledby="orders-heading">
        <h3 id="orders-heading" className="mb-3 font-mono text-xs tracking-[0.18em] text-bone/55 uppercase">
          Orders
        </h3>
        {orders === null ? (
          <p className="text-sm text-bone/60">Loading…</p>
        ) : orders.length === 0 ? (
          <p className="text-sm text-bone/60">No orders yet.</p>
        ) : (
          <ul className="max-h-56 divide-y divide-ink-line overflow-y-auto border-y border-ink-line">
            {orders.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-3 font-mono text-sm">
                <span>
                  #{o.id.slice(0, 8).toUpperCase()}
                  <span className="ml-3 text-bone/55">{date.format(new Date(o.createdAt))}</span>
                </span>
                <span className="tabular">{formatPrice(o.totalAmount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Dialog>
  );
}
