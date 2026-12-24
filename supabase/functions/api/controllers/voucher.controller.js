import { supabase } from "../lib/supabase.js";

// Who holds a voucher is stored in its userId. Blank means anyone with the code can claim it.
const UNCLAIMED = "";
const invalid = { error: "That code isn't valid." };

const releaseHeld = (userId, exceptId) => {
  const query = supabase
    .from("coupons")
    .update({ userId: UNCLAIMED, updatedAt: new Date().toISOString() })
    .eq("userId", userId)
    .eq("isActive", true);
  return exceptId ? query.neq("id", exceptId) : query;
};

export const claimVoucher = async (req, res) => {
  try {
    const code = req.body?.code;
    const userId = req.user.id;
    if (typeof code !== "string" || !code.trim()) return res.status(400).json(invalid);

    const { data: coupon, error } = await supabase
      .from("coupons")
      .select("id, code, discountPercentage, expirationDate, userId")
      .eq("code", code.trim())
      .eq("isActive", true)
      .maybeSingle();
    if (error) throw error;

    const usable = coupon && [UNCLAIMED, userId].includes(coupon.userId) && new Date(coupon.expirationDate) > new Date();
    if (!usable) return res.status(400).json(invalid);

    // Only succeeds if nobody else claimed it since the check above.
    const { data: claimed, error: claimError } = await supabase
      .from("coupons")
      .update({ userId, updatedAt: new Date().toISOString() })
      .eq("id", coupon.id)
      .eq("userId", coupon.userId)
      .eq("isActive", true)
      .select("code, discountPercentage, expirationDate")
      .maybeSingle();
    if (claimError) throw claimError;
    if (!claimed) return res.status(400).json(invalid);

    // One voucher per customer at a time.
    const { error: releaseError } = await releaseHeld(userId, coupon.id);
    if (releaseError) throw releaseError;

    return res.status(200).json({ coupon: claimed });
  } catch (error) {
    console.error("Voucher claim failed:", error);
    return res.status(500).json({ error: "Couldn't apply that code. Please try again." });
  }
};

export const releaseVoucher = async (req, res) => {
  try {
    const { error } = await releaseHeld(req.user.id);
    if (error) throw error;
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Voucher release failed:", error);
    return res.status(500).json({ error: "Couldn't remove that voucher. Please try again." });
  }
};
