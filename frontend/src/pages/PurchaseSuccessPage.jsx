import { useEffect, useState } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";
import { button } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { useCartStore } from "../stores/useCartStore";
import Seo from "../components/Seo";

export default function PurchaseSuccessPage() {
  const clearCart = useCartStore((s) => s.clearCart);
  const [sessionId] = useState(() => new URLSearchParams(window.location.search).get("session_id"));
  const [state, setState] = useState(sessionId ? { status: "processing" } : { status: "error", message: "No checkout session was found." });

  useGround(state.status === "error" ? "trail" : "send");

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const res = await fetch("/api/payments/checkout-success", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
          body: JSON.stringify({ sessionId }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || data.error || "We couldn't confirm that payment.");
        await clearCart();
        if (!cancelled) setState({ status: "done", orderId: data.orderId });
      } catch (error) {
        if (!cancelled) setState({ status: "error", message: error.message });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, clearCart]);

  return (
    <section className="mx-auto flex min-h-[calc(100svh-4.5rem)] max-w-400 flex-col justify-center px-4 py-20 sm:px-8">
      <Seo title="Order confirmation" description="Your Legxcy order." path="/purchase-success" noindex />
      {state.status === "processing" && (
        <>
          <h1 className="display text-[clamp(4.5rem,15vw,14rem)]">Charging…</h1>
          <p className="mt-5 text-lg">Confirming your payment.</p>
          <ChargeBar />
        </>
      )}
      {state.status === "done" && (
        <>
          <h1 className="display text-[clamp(4.5rem,15vw,14rem)]">Fully charged</h1>
          <p className="mt-5 text-lg">Your order is confirmed. A confirmation is on its way to your inbox.</p>
          <ChargeBar full />
          <dl className="mt-8 flex flex-wrap gap-x-14 gap-y-4 text-lg">
            {state.orderId && (
              <div className="flex flex-col">
                <dt className="font-bold">Order</dt>
                <dd>#{String(state.orderId).slice(0, 8).toUpperCase()}</dd>
              </div>
            )}
            <div className="flex flex-col">
              <dt className="font-bold">Delivery</dt>
              <dd>3–5 working days</dd>
            </div>
          </dl>
          <Link viewTransition to="/category/all" className={`${button.primary} mt-10 self-start`}>Keep browsing</Link>
        </>
      )}
      {state.status === "error" && (
        <>
          <h1 className="display max-w-5xl text-[clamp(3.5rem,10vw,9rem)]">We couldn&rsquo;t confirm that order</h1>
          <p className="mt-6 max-w-lg text-lg">{state.message} If you were charged, your order history will show it shortly.</p>
          <Link viewTransition to="/cart" className={`${button.secondary} mt-10 self-start`}>Back to cart</Link>
        </>
      )}
    </section>
  );
}

function ChargeBar({ full = false }) {
  return (
    <div className="mt-8 flex h-6 max-w-lg gap-1.5" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <motion.span
          key={i}
          className="flex-1 rounded-xs bg-ink"
          initial={{ opacity: 0.12 }}
          animate={full ? { opacity: 1 } : { opacity: [0.12, 1, 0.12] }}
          transition={full ? { delay: i * 0.05 } : { duration: 1.2, repeat: Infinity, delay: i * 0.08 }}
        />
      ))}
    </div>
  );
}
