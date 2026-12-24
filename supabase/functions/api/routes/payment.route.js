import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { claimVoucher, releaseVoucher } from "../controllers/voucher.controller.js";
import {
  checkoutSuccess,
  createCheckoutSession,
} from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/create-checkout-session", protectRoute, createCheckoutSession);
router.post("/checkout-success", protectRoute, checkoutSuccess);
router.post("/claim-voucher", protectRoute, claimVoucher);
router.post("/release-voucher", protectRoute, releaseVoucher);

export default router;
