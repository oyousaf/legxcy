import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { LuMinus, LuPlus, LuX, LuArrowRight } from "react-icons/lu";
import toast from "react-hot-toast";
import { loadStripe } from "@stripe/stripe-js";
import { supabase } from "../lib/supabase";
import { formatPrice, parseBike, powerClass, sortBikes } from "../lib/bike";
import { button, field, label, textLink } from "../lib/ui";
import { useGround } from "../lib/useGround";
import { useCartStore } from "../stores/useCartStore";
import { useProductStore } from "../stores/useProductStore";
import BikeCutout from "../components/BikeCutout";
import BikeWall from "../components/BikeWall";
import Seo from "../components/Seo";

const stripePromise = loadStripe(
  "pk_test_51Nlrp0A9BSuAkHfX3E7SUPOcMzmJuMkku6WWMsa9wydvFQ685G8Q4KXYtHorBXCV6geXrFKjZPuzuAeNBQVtcsOR001WipQOgF"
);

export default function CartPage() {
  const { cart, loading } = useCartStore();
  useGround("send");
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
      <section className="mx-auto max-w-400 px-4 pt-8 pb-20 sm:px-8 lg:pt-12">
        <h1 className="display text-[clamp(4rem,12vw,11rem)]">Your cart</h1>

        {cart.length === 0 ? (
          <div className="mt-6">
            <p className="text-xl">{loading ? "Loading your cart…" : "Nothing here yet."}</p>
            {!loading && (
              <Link viewTransition to="/category/all" className={`${button.primary} mt-6`}>
                Browse the bikes <LuArrowRight aria-hidden />
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
            <ul className="divide-y divide-ink/15 rounded-2xl bg-white px-4 sm:px-7 lg:col-span-8">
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

      <BikeWall id="also-heading" title="Riders also looked at" bikes={suggestions} />
    </>
  );
}

function CartLine({ item }) {
  const { updateQuantity, removeFromCart } = useCartStore();
  const { model, kw } = parseBike(item.name);
  const qtyButton = "grid size-11 place-items-center rounded-full hover:bg-ink hover:text-white disabled:opacity-40";

  return (
    <li className="grid grid-cols-[6rem_1fr] gap-4 py-6 sm:grid-cols-[9rem_1fr_auto] sm:items-center sm:gap-6">
      <div data-power={powerClass(kw).key} className="aspect-4/3 rounded-lg bg-(--tile) p-2">
        <BikeCutout src={item.image} className="size-full" />
      </div>
      <div className="min-w-0">
        <Link viewTransition to={`/bike/${item.id}`} className="display text-2xl decoration-3 underline-offset-4 hover:underline sm:text-3xl">{model}</Link>
        <p className="mt-1 text-ink/80 tabular">{formatPrice(item.price)} each</p>
        <div className="mt-3 flex items-center gap-4">
          <div className="flex items-center rounded-full border-2 border-ink/25" role="group" aria-label={`Quantity of ${model}`}>
            <button type="button" className={qtyButton} onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">
              <LuMinus aria-hidden />
            </button>
            <span className="w-8 text-center font-semibold tabular" aria-live="polite">{item.quantity}</span>
            <button type="button" className={qtyButton} onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">
              <LuPlus aria-hidden />
            </button>
          </div>
          <button type="button" onClick={() => removeFromCart(item.id)} className="flex min-h-11 items-center gap-1 font-semibold hover:text-alarm">
            <LuX aria-hidden /> Remove<span className="sr-only"> {model}</span>
          </button>
        </div>
      </div>
      <p className="col-start-2 text-xl font-bold tabular sm:col-start-auto sm:text-right">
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
    <div className="rounded-2xl bg-ink p-6 text-white sm:p-7">
      <h2 className="display text-4xl">Summary</h2>
      <dl className="mt-5 space-y-2 tabular">
        <div className="flex justify-between"><dt className="text-white/80">Subtotal</dt><dd>{formatPrice(subtotal, { pence: true })}</dd></div>
        {coupon && (
          <div className="flex justify-between text-starter">
            <dt>{coupon.code} (−{coupon.discountPercentage}%)</dt>
            <dd>−{formatPrice(subtotal - total, { pence: true })}</dd>
          </div>
        )}
        <div className="flex justify-between"><dt className="text-white/80">Delivery</dt><dd>Free</dd></div>
        <div className="flex justify-between border-t border-white/25 pt-3 text-xl font-bold">
          <dt>Total</dt><dd>{formatPrice(total, { pence: true })}</dd>
        </div>
      </dl>
      <button type="button" onClick={checkout} disabled={busy} className={`${button.primary} mt-6 w-full bg-white! text-ink! hover:bg-starter! focus-visible:outline-white`}>
        {busy ? "Opening checkout…" : "Checkout"} {!busy && <LuArrowRight aria-hidden />}
      </button>
      <p className="mt-3 text-center text-sm text-white/80">Payments by Stripe, in test mode.</p>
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
      <div className="flex items-center justify-between rounded-2xl bg-white px-6 py-4">
        <p>
          <span className="font-bold">{coupon.code}</span> applied
        </p>
        <button type="button" onClick={removeCoupon} className={`${textLink} min-h-11`}>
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
      className="rounded-2xl bg-white p-6"
    >
      <label htmlFor="coupon" className={label}>Voucher or gift card</label>
      <div className="flex gap-2">
        <input
          id="coupon"
          className={field}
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
