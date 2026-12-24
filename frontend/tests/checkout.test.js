import { beforeEach, expect, test, vi } from "vitest";
import { call, fakeSupabase } from "./helpers/fakeSupabase";

const { tables, stripe } = vi.hoisted(() => {
  globalThis.Deno = { env: { get: (key) => ({ CLIENT_URL: "https://shop.test", STRIPE_WEBHOOK_SECRET: "whsec_test" })[key] } };
  return {
    tables: {},
    stripe: {
      coupons: { create: vi.fn(async () => ({ id: "stripe-coupon" })) },
      checkout: { sessions: { create: vi.fn(async () => ({ id: "cs_1", url: "https://stripe.test/cs_1" })), retrieve: vi.fn(), list: vi.fn(() => []), expire: vi.fn(async () => {}) } },
      webhooks: { constructEventAsync: vi.fn() },
    },
  };
});

vi.mock("../../supabase/functions/api/lib/supabase.js", () => ({ supabase: { from: (t) => fakeSupabase(tables).from(t) } }));
vi.mock("../../supabase/functions/api/lib/stripe.js", () => ({ stripe, cryptoProvider: {} }));

const { checkoutSuccess, createCheckoutSession, stripeWebhook } = await import("../../supabase/functions/api/controllers/payment.controller.js");
const { claimVoucher, releaseVoucher } = await import("../../supabase/functions/api/controllers/voucher.controller.js");
const { sitemap } = await import("../../supabase/functions/api/controllers/sitemap.controller.js");

const FALCON = "00000000-0000-4000-8000-000000000001";
const YOZMA = "00000000-0000-4000-8000-000000000002";
const me = { id: "me" };
const tomorrow = new Date(Date.now() + 864e5).toISOString();
const yesterday = new Date(Date.now() - 864e5).toISOString();
const voucher = (code, extra) => ({ id: code, code, discountPercentage: 10, isActive: true, userId: "", expirationDate: tomorrow, ...extra });

const checkout = (products, couponCode) => call(createCheckoutSession, { user: me, body: { products, couponCode } });
const claim = (code) => call(claimVoucher, { user: me, body: { code } });
const holder = (code) => tables.coupons.find((c) => c.code === code).userId;
const charged = () => stripe.checkout.sessions.create.mock.lastCall[0].line_items.map((l) => [l.price_data.unit_amount, l.quantity]);

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  tables.products = [
    { id: FALCON, name: "Falcon GT", price: "3699", image: "f.webp", updatedAt: yesterday },
    { id: YOZMA, name: "Yozma", price: "1185.5", image: "", updatedAt: yesterday },
  ];
  tables.coupons = [voucher("FREE"), voucher("SECOND"), voucher("MINE", { userId: "me" }), voucher("THEIRS", { userId: "someone" }), voucher("OLD", { expirationDate: yesterday }), voucher("USED", { isActive: false })];
  tables.orders = [];
  tables.cart_items = [
    { userId: "me", productId: FALCON },
    { userId: "me", productId: YOZMA },
    { userId: "someone", productId: FALCON },
  ];
});

test("charges the database price, whatever the browser sends", async () => {
  const res = await checkout([{ id: FALCON, quantity: 1, price: 1, name: "Cheap" }]);
  expect(res.statusCode).toBe(200);
  expect(charged()).toEqual([[369900, 1]]);
});

test("adds up repeated lines and handles pence", async () => {
  await checkout([{ id: YOZMA, quantity: 1 }, { id: YOZMA, quantity: 2 }]);
  expect(charged()).toEqual([[118550, 3]]);
});

test.each([
  ["an empty cart", []],
  ["no cart at all", undefined],
  ["a quantity of zero", [{ id: FALCON, quantity: 0 }]],
  ["a negative quantity", [{ id: FALCON, quantity: -1 }]],
  ["half a bike", [{ id: FALCON, quantity: 0.5 }]],
  ["far too many", [{ id: FALCON, quantity: 21 }]],
  ["a bike that isn't listed", [{ id: "00000000-0000-4000-8000-000000000009", quantity: 1 }]],
  ["a made-up id", [{ id: "nope", quantity: 1 }]],
])("refuses %s", async (_name, products) => {
  expect((await checkout(products)).statusCode).toBe(400);
  expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
});

test("applies a voucher the customer holds", async () => {
  expect((await checkout([{ id: FALCON, quantity: 1 }], "MINE")).statusCode).toBe(200);
  expect(stripe.coupons.create).toHaveBeenCalledWith({ percent_off: 10, duration: "once" });
});

test.each(["THEIRS", "FREE", "OLD", "USED", "INVENTED"])("refuses the voucher %s at checkout", async (code) => {
  expect((await checkout([{ id: FALCON, quantity: 1 }], code)).statusCode).toBe(400);
});

test("claims a free voucher and lets go of the last one", async () => {
  expect((await claim("FREE")).body.coupon.code).toBe("FREE");
  expect([holder("FREE"), holder("MINE")]).toEqual(["me", ""]);
});

test.each(["THEIRS", "OLD", "USED", "INVENTED", "", { $ne: "" }])("won't claim %j", async (code) => {
  expect((await claim(code)).statusCode).toBe(400);
  expect(holder("THEIRS")).toBe("someone");
});

test("releasing a voucher only touches your own", async () => {
  await call(releaseVoucher, { user: me });
  expect([holder("MINE"), holder("THEIRS")]).toEqual(["", "someone"]);
});

test("closes an earlier checkout that used the same voucher", async () => {
  stripe.checkout.sessions.list.mockReturnValueOnce([
    { id: "cs_old", metadata: { couponCode: "MINE" } },
    { id: "cs_other", metadata: { couponCode: "THEIRS" } },
    { id: "cs_plain", metadata: {} },
  ]);
  await checkout([{ id: FALCON, quantity: 1 }], "MINE");
  expect(stripe.checkout.sessions.expire.mock.calls).toEqual([["cs_old"]]);
});

test("won't start a second checkout if the first can't be closed", async () => {
  stripe.checkout.sessions.list.mockReturnValueOnce([{ id: "cs_old", metadata: { couponCode: "MINE" } }]);
  stripe.checkout.sessions.expire.mockRejectedValueOnce(new Error("already paid"));
  expect((await checkout([{ id: FALCON, quantity: 1 }], "MINE")).statusCode).toBe(400);
  expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
});

const paidSession = (extra) => ({
  id: "cs_1",
  created: 1_700_000_000,
  amount_total: 332910,
  payment_status: "paid",
  metadata: { userId: "me", couponCode: "MINE", item_0: JSON.stringify({ id: FALCON, quantity: 1, price: 3699 }) },
  ...extra,
});
const webhook = (session) => {
  stripe.webhooks.constructEventAsync.mockResolvedValue({ type: "checkout.session.completed", data: { object: session } });
  return call(stripeWebhook, { body: new Uint8Array(), headers: { "stripe-signature": "sig" } });
};
const confirm = (user = me) => call(checkoutSuccess, { user, body: { sessionId: "cs_1" } });

test("saves one order when both Stripe and the customer report it", async () => {
  stripe.checkout.sessions.retrieve.mockResolvedValue(paidSession());
  await webhook(paidSession());
  const res = await confirm();
  expect(res.body.success).toBe(true);
  expect(tables.orders).toHaveLength(1);
  expect(tables.orders[0]).toMatchObject({ userId: "me", totalAmount: 3329.1, stripeSessionId: "cs_1" });
});

test("uses up the voucher once the order is paid", async () => {
  await webhook(paidSession());
  expect(tables.coupons.find((c) => c.code === "MINE").isActive).toBe(false);
});

test("takes the paid bikes out of the cart, once, and nobody else's", async () => {
  await webhook(paidSession());
  const left = [{ userId: "me", productId: YOZMA }, { userId: "someone", productId: FALCON }];
  expect(tables.cart_items).toEqual(left);

  tables.cart_items.push({ userId: "me", productId: FALCON });
  await webhook(paidSession());
  expect(tables.cart_items).toHaveLength(3);
});

test("doesn't save an unpaid order", async () => {
  stripe.checkout.sessions.retrieve.mockResolvedValue(paidSession({ payment_status: "unpaid" }));
  await webhook(paidSession({ payment_status: "unpaid" }));
  expect((await confirm()).statusCode).toBe(400);
  expect(tables.orders).toHaveLength(0);
});

test("won't confirm someone else's order", async () => {
  stripe.checkout.sessions.retrieve.mockResolvedValue(paidSession());
  expect((await confirm({ id: "someone" })).statusCode).toBe(404);
  expect(tables.orders).toHaveLength(0);
});

test("rejects a webhook Stripe didn't sign", async () => {
  stripe.webhooks.constructEventAsync.mockRejectedValue(new Error("bad signature"));
  const res = await call(stripeWebhook, { body: new Uint8Array(), headers: {} });
  expect(res.statusCode).toBe(400);
  expect(tables.orders).toHaveLength(0);
});

test("lists every bike in the sitemap", async () => {
  const res = await call(sitemap, {});
  expect(res.headers["Content-Type"]).toContain("xml");
  for (const id of [FALCON, YOZMA]) expect(res.body).toContain(`<loc>https://shop.test/bike/${id}</loc>`);
});
