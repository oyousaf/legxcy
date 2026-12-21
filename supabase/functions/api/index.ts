// Supabase Edge Function: Stripe checkout only. Products, cart, coupons and
// auth are read and written by the frontend directly through supabase-js.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import express from "npm:express@4.18.2";
import cors from "npm:cors";

import paymentRoutes from "./routes/payment.route.js";
import { stripeWebhook } from "./controllers/payment.controller.js";

const app = express();

// The webhook needs the raw body for signature checks, so it's mounted before
// the JSON parser.
app.post("/api/payments/webhook", stripeWebhook);

app.use(
  cors({
    origin: ["https://legxcy.uk", "https://www.legxcy.uk", "http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use("/api/payments", paymentRoutes);

app.all("*", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(8000);
