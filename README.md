# ⚡ Legxcy | High-Performance Electric Bikes

A full-stack e-commerce shop for electric dirt bikes, pit bikes and e-motos: Sur-Ron, Talaria, E Ride Pro, Altis, Qulbix, 79Bike and more, ranked by peak power and priced in pounds.

---

## 🚀 Capabilities

- Catalogue → product page → cart → Stripe checkout → order history
- Every bike on one 0–25 kW power scale, with a ranked power ladder and spec readouts parsed from each listing
- Supabase auth with customer and admin roles
- Admin dashboard: add, edit, feature and remove bikes (including photo uploads), plus sales analytics
- Vouchers and gift cards at checkout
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
- `supabase/functions/api/`: an Edge Function that handles Stripe checkout sessions, order confirmation and the webhook. Vercel rewrites `/api/*` to it, and the Vite dev server proxies it the same way.

---

## 📌 Status

💚 **Completed and intentionally archived.** Built to explore full-stack e-commerce patterns, authentication and payment integrations in a modern React stack.
