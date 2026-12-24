import { useEffect, useState } from "react";
import { LuArrowRight, LuCheck, LuCopy } from "react-icons/lu";
import { supabase } from "../lib/supabase";
import { button } from "../lib/ui";
import { useCartStore } from "../stores/useCartStore";
import Dialog from "./Dialog";

const TEST_CARD = "4242 4242 4242 4242";

async function createSession({ cart, coupon }) {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch("/api/payments/create-checkout-session", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
    body: JSON.stringify({ products: cart.map(({ id, quantity }) => ({ id, quantity })), couponCode: coupon?.code ?? null }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.url) throw new Error(data.error || "Couldn't start checkout. Please try again.");
  return data.url;
}

// The last stop before Stripe: says plainly that this is a portfolio project
// and hands over the card that works. Messages stay inside the dialog, because
// toasts sit behind its backdrop.
export default function CheckoutDialog({ onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  // Coming back from Stripe with the Back button can restore this page mid-redirect.
  useEffect(() => {
    const onShow = (e) => e.persisted && setBusy(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(TEST_CARD.replaceAll(" ", ""));
      setCopied(true);
    } catch {
      setError("Couldn't copy the number, so you'll need to type it in.");
    }
  };

  const pay = async () => {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await createSession(useCartStore.getState()));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };

  return (
    <Dialog title="Before you pay" onClose={onClose}>
      <p className="text-lg">
        This is a portfolio project, so no bike will be sent and no money is taken. Real cards won&rsquo;t work. Use this test card instead.
      </p>

      <div className="mt-5 rounded-2xl bg-starter p-4 sm:p-5">
        <p className="font-semibold">Test card</p>
        <p className="display mt-1 text-[clamp(1.375rem,7.3vw,2.75rem)] whitespace-nowrap tabular">{TEST_CARD}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p>Any future date, any 3-digit CVC</p>
          <button type="button" onClick={copy} className={`${button.secondary} min-h-11! px-4!`}>
            {copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
            <span aria-live="polite">{copied ? "Copied" : "Copy number"}</span>
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-4 font-semibold text-alarm">{error}</p>}

      <button type="button" onClick={pay} disabled={busy} className={`${button.primary} mt-5 w-full`}>
        {busy ? "Opening payment…" : "Continue to payment"} {!busy && <LuArrowRight aria-hidden />}
      </button>
    </Dialog>
  );
}
