# ⚡ Legxcy | High-Performance Electric Bikes

A full-stack e-commerce shop for electric dirt bikes, pit bikes and e-motos: Sur-Ron, Talaria, E Ride Pro, Altis, Qulbix, 79Bike and more, ranked by peak power and priced in pounds.

---

## 🚀 Capabilities

- Catalogue → product page → cart → Stripe checkout → order history
- Drag the home page throttle from 1 kW to 45 kW: the bike, its power figure and the page colour all follow
- Four colour-coded power classes, with filters by class and drive, and specs parsed from each listing
- Supabase auth with customer and admin roles
- Admin dashboard: add, edit, feature and remove bikes (including photo uploads), plus sales analytics
- Vouchers and gift cards at checkout, with every price read from the database on the server
- Responsive, keyboard-accessible and respectful of reduced motion

---

## 🧩 Tech stack

- ⚛️ **React 19** with **React Router 8**
- ⚡ **Vite 8**
- 💨 **Tailwind CSS 4**
- 🎬 **Motion**
- 🧠 **Zustand**
- 🗄️ **Supabase** (Postgres, Auth, Storage, Edge Functions)
- 💳 **Stripe** (test mode)

---

## 🗂️ Structure

- `frontend/`: the React app, deployed on Vercel. It talks to Supabase directly for products, cart, coupons and auth.
- `supabase/functions/api/`: an Edge Function that handles Stripe checkout sessions, vouchers, order confirmation, the webhook and the sitemap. Vercel rewrites `/api/*` to it, and the Vite dev server proxies it the same way.
- `supabase/migrations/`: the access rules for customer profiles and vouchers.

---

## 🧪 Tests

Run `npm test` in `frontend/`. GitHub runs the same tests on every push. They cover:

- **Checkout:** prices come from the database, bad carts are refused, vouchers work once, and an order is saved once however it's reported
- **Access rules:** the real migrations run in an in-memory Postgres, checking what a visitor, a customer and an admin can each see and change
- **Listings:** specs, power classes, prices and sorting

---

## 📌 Status

💚 **Completed and intentionally archived.** Built to explore full-stack e-commerce patterns, authentication and payment integrations in a modern React stack.
