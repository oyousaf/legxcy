import { supabase } from "../lib/supabase.js";
import { cryptoProvider, stripe } from "../lib/stripe.js";

const WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");
const CLIENT_URL = Deno.env.get("CLIENT_URL");
const UNIQUE_VIOLATION = "23505";
const MAX_QUANTITY = 20;
const MAX_LINES = 40; // Stripe allows 50 metadata keys, one of which each line uses.
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// A problem the customer can act on, as opposed to a server fault.
class CheckoutError extends Error {}

// The browser only says which bikes and how many. Names, photos and prices are
// always read from the database, so an edited request can't change what's charged.
async function priceCart(requested) {
  if (!Array.isArray(requested) || requested.length === 0) throw new CheckoutError("Your cart is empty.");
  if (requested.length > MAX_LINES) throw new CheckoutError("That's too many different bikes for one order.");

  const quantities = new Map();
  for (const item of requested) {
    const id = item?.id;
    const quantity = item?.quantity;
    if (!UUID.test(id) || !Number.isInteger(quantity) || quantity < 1) throw new CheckoutError("Something in your cart isn't valid.");
    quantities.set(id, (quantities.get(id) ?? 0) + quantity);
  }
  if ([...quantities.values()].some((q) => q > MAX_QUANTITY)) throw new CheckoutError(`You can order up to ${MAX_QUANTITY} of each bike.`);

  const { data, error } = await supabase
    .from("products")
    .select("id, name, price, image")
    .in("id", [...quantities.keys()]);
  if (error) throw error;
  if (data.length !== quantities.size) throw new CheckoutError("A bike in your cart is no longer for sale. Remove it and try again.");

  return data.map((p) => ({ ...p, price: Number(p.price), quantity: quantities.get(p.id) }));
}

async function findCoupon(code, userId) {
  if (!code) return null;
  const { data, error } = await supabase
    .from("coupons")
    .select("code, discountPercentage, expirationDate")
    .eq("code", String(code))
    .eq("userId", userId)
    .eq("isActive", true)
    .maybeSingle();
  if (error) throw error;
  const expired = data?.expirationDate && new Date(data.expirationDate) < new Date();
  if (!data || expired) throw new CheckoutError("That code isn't valid any more. Remove it and try again.");
  return data;
}

// A voucher works once, so only its newest checkout can be paid. Any older one
// still open for the same voucher is closed first.
async function closeOtherCheckouts(couponCode) {
  for await (const session of stripe.checkout.sessions.list({ status: "open", limit: 100 })) {
    if (session.metadata?.couponCode !== couponCode) continue;
    try {
      await stripe.checkout.sessions.expire(session.id);
    } catch (error) {
      console.error("Could not close an earlier checkout:", error.message);
      throw new CheckoutError("That voucher is being used in another checkout. Try again in a minute.");
    }
  }
}

export const createCheckoutSession = async (req, res) => {
  try {
    if (!CLIENT_URL) throw new Error("Missing CLIENT_URL");
    const { products, couponCode } = req.body ?? {};
    const userId = req.user.id;

    const bikes = await priceCart(products);
    const coupon = await findCoupon(couponCode, userId);
    if (coupon) await closeOtherCheckouts(coupon.code);
    const discount = coupon && (await stripe.coupons.create({ percent_off: coupon.discountPercentage, duration: "once" }));

    const metadata = { userId, couponCode: coupon?.code ?? "" };
    bikes.forEach((b, i) => {
      metadata[`item_${i}`] = JSON.stringify({ id: b.id, quantity: b.quantity, price: b.price });
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      line_items: bikes.map((b) => ({
        quantity: b.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(b.price * 100),
          product_data: { name: b.name, images: b.image ? [b.image] : [] },
        },
      })),
      ...(discount && { discounts: [{ coupon: discount.id }] }),
      success_url: `${CLIENT_URL}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${CLIENT_URL}/purchase-cancel`,
      metadata,
    });

    return res.status(200).json({ id: session.id, url: session.url });
  } catch (error) {
    if (error instanceof CheckoutError) return res.status(400).json({ error: error.message });
    console.error("Checkout session failed:", error);
    return res.status(500).json({ error: "Couldn't start checkout. Please try again." });
  }
};

// Saves the order once, however many times it's called: both the success page
// and the webhook end up here.
async function recordOrder(session) {
  const { userId, couponCode, ...rest } = session.metadata;

  const products = Object.keys(rest)
    .filter((key) => key.startsWith("item_"))
    .map((key) => JSON.parse(rest[key]));

  let { data, error } = await supabase
    .from("orders")
    .insert({
      userId,
      products: JSON.stringify(products),
      totalAmount: session.amount_total / 100,
      stripeSessionId: session.id,
      createdAt: new Date(session.created * 1000).toISOString(),
    })
    .select("id")
    .single();
  const alreadySaved = error?.code === UNIQUE_VIOLATION;
  if (alreadySaved) {
    ({ data, error } = await supabase.from("orders").select("id").eq("stripeSessionId", session.id).single());
  }
  if (error) throw error;

  // Matched on the code alone: it may have been released since checkout started.
  if (couponCode) {
    const { error: couponError } = await supabase.from("coupons").update({ isActive: false }).eq("code", couponCode);
    if (couponError) throw couponError;
  }

  // Only the first time, so a late webhook can't empty a cart started since.
  if (!alreadySaved) {
    const { error: cartError } = await supabase.from("cart_items").delete().eq("userId", userId).in("productId", products.map((p) => p.id));
    if (cartError) console.error("Order saved, but the cart wasn't cleared:", cartError);
  }
  return data.id;
}

export const checkoutSuccess = async (req, res) => {
  try {
    const { sessionId } = req.body ?? {};
    if (typeof sessionId !== "string" || !sessionId.startsWith("cs_")) return res.status(400).json({ error: "Missing sessionId" });

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.metadata?.userId !== req.user.id) return res.status(404).json({ error: "We couldn't find that order." });
    if (session.payment_status === "unpaid") return res.status(400).json({ error: "Payment not completed." });

    return res.status(200).json({ success: true, orderId: await recordOrder(session) });
  } catch (error) {
    console.error("Checkout success failed:", error);
    return res.status(500).json({ error: "We couldn't confirm that payment." });
  }
};

export const stripeWebhook = async (req, res) => {
  let event;
  try {
    event = await stripe.webhooks.constructEventAsync(
      new TextDecoder().decode(req.body),
      req.headers["stripe-signature"],
      WEBHOOK_SECRET,
      undefined,
      cryptoProvider
    );
  } catch (error) {
    console.error("Webhook signature rejected:", error.message);
    return res.status(400).json({ error: "Invalid signature" });
  }

  try {
    const session = event.data.object;
    if (event.type === "checkout.session.completed" && session.payment_status !== "unpaid" && session.metadata?.userId) {
      await recordOrder(session);
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    // A 500 makes Stripe retry later.
    console.error("Webhook failed:", error);
    return res.status(500).json({ error: "Webhook error" });
  }
};
