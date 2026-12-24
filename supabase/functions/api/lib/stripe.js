import Stripe from "stripe";

const key = Deno.env.get("STRIPE_SECRET_KEY");
if (!key) throw new Error("Missing STRIPE_SECRET_KEY in Edge Function env vars.");

export const stripe = new Stripe(key, { httpClient: Stripe.createFetchHttpClient() });

// Deno only has async Web Crypto, so webhook signatures are checked with this.
export const cryptoProvider = Stripe.createSubtleCryptoProvider();
