import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { LuMinus, LuPlus, LuX, LuArrowRight } from "react-icons/lu";
import toast from "react-hot-toast";
import { loadStripe } from "@stripe/stripe-js";
import { supabase } from "../lib/supabase";
import { formatPrice, parseBike, sortBikes } from "../lib/bike";
import { button, eyebrow, field, label } from "../lib/ui";
import { useCartStore } from "../stores/useCartStore";
import { useProductStore } from "../stores/useProductStore";
import BikeStage from "../components/BikeStage";
import BikeCard from "../components/BikeCard";
import Seo from "../components/Seo";

const stripePromise = loadStripe(
  "pk_test_51Nlrp0A9BSuAkHfX3E7SUPOcMzmJuMkku6WWMsa9wydvFQ685G8Q4KXYtHorBXCV6geXrFKjZPuzuAeNBQVtcsOR001WipQOgF"
);

export default function CartPage() {
  const { cart, loading } = useCartStore();
  const products = useProductStore((s) => s.products);
  const suggestions = useMemo(() => {
    const inCart = new Set(cart.map((c) => c.id));
    return sortBikes(products.filter((p) => !inCart.has(p.id)), "power")
      .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
      .slice(0, 4);
  }, [products, cart]);

  return (
    <>
      <Seo title="Your cart" description="Review your Legxcy cart and check out securely." path="/cart" noindex />
      <section className="mx-auto max-w-360 px-4 pt-14 pb-20 sm:px-8">
        <p className={eyebrow}>{cart.length} {cart.length === 1 ? "machine" : "machines"}</p>
        <h1 className="display mt-4 text-[clamp(3.75rem,10vw,8.5rem)]">Your cart</h1>

        {cart.length === 0 ? (
          <div className="mt-12 border border-ink-line p-10 text-center">
            <p className="text-lg text-bone/70">{loading ? "Loading your cart…" : "Nothing here yet."}</p>
            {!loading && (
              <Link viewTransition to="/category/all" className={`${button.primary} mt-6`}>
                Browse the machines <LuArrowRight aria-hidden />
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            <ul className="border-t border-ink-line lg:col-span-8">
              {cart.map((item) => (
                <CartLine key={item.id} item={item} />
              ))}
            </ul>
            <div className="space-y-6 lg:col-span-4">
              <Summary />
              <CouponForm />
            </div>
          </div>
        )}
      </section>

      {suggestions.length > 0 && (
        <section className="border-t border-ink-line bg-ink-deep" aria-labelledby="also-heading">
          <div className="mx-auto max-w-360 px-4 py-20 sm:px-8">
            <h2 id="also-heading" className="display mb-10 text-5xl sm:text-7xl">Riders also looked at</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {suggestions.map((p) => (
                <BikeCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function CartLine({ item }) {
  const { updateQuantity, removeFromCart } = useCartStore();
  const { model } = parseBike(item.name);
  const qtyButton = "grid size-11 place-items-center text-bone/80 hover:bg-ink-raised hover:text-volt disabled:opacity-40";

  return (
    <li className="grid grid-cols-[6rem_1fr] gap-4 border-b border-ink-line py-5 sm:grid-cols-[9rem_1fr_auto] sm:items-center sm:gap-6">
      <BikeStage src={item.image} alt="" className="aspect-4/3" />
      <div className="min-w-0">
        <Link viewTransition to={`/bike/${item.id}`} className="font-display text-lg font-extrabold tracking-wide uppercase hover:text-volt">{model}</Link>
        <p className="mt-1 font-mono text-sm text-bone/60 tabular">{formatPrice(item.price)} each</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex items-center border border-ink-line" role="group" aria-label={`Quantity of ${model}`}>
            <button type="button" className={qtyButton} onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">
              <LuMinus aria-hidden />
            </button>
            <span className="w-8 text-center font-mono tabular" aria-live="polite">{item.quantity}</span>
            <button type="button" className={qtyButton} onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">
              <LuPlus aria-hidden />
            </button>
          </div>
          <button type="button" onClick={() => removeFromCart(item.id)} className="flex min-h-11 items-center gap-1 text-sm text-bone/60 hover:text-signal">
            <LuX aria-hidden /> Remove<span className="sr-only"> {model}</span>
          </button>
        </div>
      </div>
      <p className="col-start-2 font-mono text-lg font-semibold tabular sm:col-start-auto sm:text-right">
        {formatPrice(item.price * item.quantity)}
      </p>
    </li>
  );
}

function Summary() {
  const { cart, coupon, subtotal, total } = useCartStore();
  const [busy, setBusy] = useState(false);

  const checkout = async () => {
    setBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/payments/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({ products: cart, couponCode: coupon?.code ?? null }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.id) throw new Error(data.error || "Couldn't start checkout");
      const stripe = await stripePromise;
      const { error } = await stripe.redirectToCheckout({ sessionId: data.id });
      if (error) throw error;
    } catch (error) {
      toast.error(error.message || "Checkout failed");
      setBusy(false);
    }
  };

  return (
    <div className="border border-ink-line bg-ink-deep/60 p-6">
      <h2 className="font-mono text-xs tracking-[0.18em] text-bone/55 uppercase">Summary</h2>
      <dl className="mt-4 space-y-2 font-mono text-sm tabular">
        <div className="flex justify-between"><dt className="text-bone/70">Subtotal</dt><dd>{formatPrice(subtotal, { pence: true })}</dd></div>
        {coupon && (
          <div className="flex justify-between text-volt">
            <dt>{coupon.code} (−{coupon.discountPercentage}%)</dt>
            <dd>−{formatPrice(subtotal - total, { pence: true })}</dd>
          </div>
        )}
        <div className="flex justify-between"><dt className="text-bone/70">Delivery</dt><dd>Free</dd></div>
        <div className="flex justify-between border-t border-ink-line pt-3 text-lg font-semibold">
          <dt>Total</dt><dd>{formatPrice(total, { pence: true })}</dd>
        </div>
      </dl>
      <button type="button" onClick={checkout} disabled={busy} className={`${button.primary} mt-6 w-full`}>
        {busy ? "Opening checkout…" : "Checkout"} {!busy && <LuArrowRight aria-hidden />}
      </button>
      <p className="mt-3 text-center text-xs text-bone/50">Payments by Stripe, in test mode.</p>
    </div>
  );
}

function CouponForm() {
  const { coupon, getMyCoupon, applyCoupon, removeCoupon } = useCartStore();
  const [code, setCode] = useState("");

  useEffect(() => {
    getMyCoupon();
  }, [getMyCoupon]);

  if (coupon) {
    return (
      <div className="flex items-center justify-between border border-dashed border-volt/50 px-5 py-4">
        <p className="font-mono text-sm">
          <span className="text-volt">{coupon.code}</span> applied
        </p>
        <button type="button" onClick={removeCoupon} className="min-h-11 text-sm text-bone/60 underline underline-offset-4 hover:text-signal">
          Remove
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (code.trim()) applyCoupon(code.trim());
      }}
      className="border border-ink-line p-6"
    >
      <label htmlFor="coupon" className={label}>Voucher or gift card</label>
      <div className="flex gap-2">
        <input
          id="coupon"
          className={`${field} font-mono`}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^a-zA-Z0-9-]/g, ""))}
          maxLength={24}
          autoComplete="off"
        />
        <button type="submit" className={button.secondary}>Apply</button>
      </div>
    </form>
  );
}
