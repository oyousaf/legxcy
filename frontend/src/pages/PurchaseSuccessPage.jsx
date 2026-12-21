import { useEffect, useState } from "react";
import { Link } from "react-router";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";
import { button, eyebrow } from "../lib/ui";
import { useCartStore } from "../stores/useCartStore";
import Seo from "../components/Seo";

export default function PurchaseSuccessPage() {
  const clearCart = useCartStore((s) => s.clearCart);
  const [sessionId] = useState(() => new URLSearchParams(window.location.search).get("session_id"));
  const [state, setState] = useState(sessionId ? { status: "processing" } : { status: "error", message: "No checkout session was found." });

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
    <section className="mx-auto flex min-h-[75vh] max-w-360 flex-col justify-center px-4 py-20 sm:px-8">
      <Seo title="Order confirmation" description="Your Legxcy order." path="/purchase-success" noindex />
      {state.status === "processing" && (
        <>
          <p className={eyebrow}>Confirming payment</p>
          <h1 className="display mt-4 text-[clamp(4rem,11vw,9.5rem)]">Charging…</h1>
          <ChargeBar />
        </>
      )}
      {state.status === "done" && (
        <>
          <p className={eyebrow}>Order confirmed</p>
          <h1 className="display mt-4 text-[clamp(4rem,11vw,9.5rem)]">
            Fully
            <br />
            <span className="text-volt">charged.</span>
          </h1>
          <ChargeBar full />
          <dl className="mt-10 grid max-w-lg grid-cols-2 border-y border-ink-line font-mono text-sm">
            {state.orderId && (
              <div className="border-r border-ink-line py-4 pr-4">
                <dt className="text-xs tracking-wider text-bone/50 uppercase">Order</dt>
                <dd className="mt-1">#{String(state.orderId).slice(0, 8).toUpperCase()}</dd>
              </div>
            )}
            <div className="py-4 pl-4">
              <dt className="text-xs tracking-wider text-bone/50 uppercase">Delivery</dt>
              <dd className="mt-1">3–5 working days</dd>
            </div>
          </dl>
          <p className="mt-6 max-w-md text-bone/70">A confirmation is on its way to your inbox.</p>
          <Link viewTransition to="/category/all" className={`${button.primary} mt-10 self-start`}>Keep browsing</Link>
        </>
      )}
      {state.status === "error" && (
        <>
          <p className="font-mono text-xs tracking-[0.18em] text-signal uppercase">Something went wrong</p>
          <h1 className="display mt-4 text-[clamp(3.25rem,8vw,6.5rem)]">We couldn&rsquo;t confirm that order</h1>
          <p className="mt-6 max-w-md text-bone/70">{state.message} If you were charged, your order history will show it shortly.</p>
          <Link viewTransition to="/cart" className={`${button.secondary} mt-10 self-start`}>Back to cart</Link>
        </>
      )}
    </section>
  );
}

function ChargeBar({ full = false }) {
  return (
    <div className="mt-10 flex h-3 max-w-lg gap-1" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <motion.span
          key={i}
          className="flex-1 bg-volt"
          initial={{ opacity: 0.12 }}
          animate={full ? { opacity: 1 } : { opacity: [0.12, 1, 0.12] }}
          transition={full ? { delay: i * 0.05 } : { duration: 1.2, repeat: Infinity, delay: i * 0.08 }}
        />
      ))}
    </div>
  );
}
