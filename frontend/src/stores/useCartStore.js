import { create } from "zustand";
import { toast } from "react-hot-toast";
import { supabase } from "../lib/supabase";
import { useUserStore } from "./useUserStore";

const currentUser = () => useUserStore.getState().user;

const totals = (cart, coupon) => {
  const subtotal = cart.reduce((sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 1), 0);
  const discount = coupon?.discountPercentage ? subtotal * (coupon.discountPercentage / 100) : 0;
  return { subtotal, total: subtotal - discount };
};

export const useCartStore = create((set, get) => ({
  cart: [],
  coupon: null,
  subtotal: 0,
  total: 0,
  loading: false,

  setCart: (cart) => set({ cart, ...totals(cart, get().coupon) }),
  setCoupon: (coupon) => set({ coupon, ...totals(get().cart, coupon) }),

  getCartItems: async () => {
    const user = currentUser();
    if (!user) return get().setCart([]);
    set({ loading: true });
    const { data, error } = await supabase
      .from("cart_items")
      .select("quantity, productId, product:productId(*)")
      .eq("userId", user.id);
    set({ loading: false });
    if (error) return toast.error(error.message || "Could not load your cart");
    get().setCart(
      (data ?? [])
        .filter((row) => row.product)
        .map((row) => ({ ...row.product, id: row.productId, quantity: row.quantity }))
    );
  },

  addToCart: async (product) => {
    const user = currentUser();
    if (!user) {
      toast.error("Log in to add bikes to your cart", { id: "login" });
      return;
    }
    const existing = get().cart.find((item) => item.id === product.id);
    const { error } = existing
      ? await supabase
          .from("cart_items")
          .update({ quantity: existing.quantity + 1 })
          .eq("userId", user.id)
          .eq("productId", product.id)
      : await supabase
          .from("cart_items")
          .insert({ userId: user.id, productId: product.id, quantity: 1 });
    if (error) return toast.error(error.message || "Could not add to cart");
    await get().getCartItems();
    toast.success(`${product.name} added to cart`);
  },

  updateQuantity: async (productId, quantity) => {
    const user = currentUser();
    if (!user) return;
    if (quantity < 1) return get().removeFromCart(productId);
    const previous = get().cart;
    get().setCart(previous.map((item) => (item.id === productId ? { ...item, quantity } : item)));
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("userId", user.id)
      .eq("productId", productId);
    if (error) {
      get().setCart(previous);
      toast.error(error.message || "Could not update quantity");
    }
  },

  removeFromCart: async (productId) => {
    const user = currentUser();
    if (!user) return;
    const previous = get().cart;
    get().setCart(previous.filter((item) => item.id !== productId));
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("userId", user.id)
      .eq("productId", productId);
    if (error) {
      get().setCart(previous);
      toast.error(error.message || "Could not remove that bike");
    }
  },

  clearCart: async () => {
    const user = currentUser();
    if (user) await supabase.from("cart_items").delete().eq("userId", user.id);
    set({ cart: [], coupon: null, subtotal: 0, total: 0 });
  },

  // Coupons are claimed per user: the coupon row's userId marks who holds it.
  getMyCoupon: async () => {
    const user = currentUser();
    if (!user) return;
    const { data } = await supabase
      .from("coupons")
      .select("*")
      .eq("userId", user.id)
      .eq("isActive", true)
      .maybeSingle();
    get().setCoupon(data ?? null);
  },

  applyCoupon: async (code) => {
    const user = currentUser();
    if (!user) return;
    const { data: coupon } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code)
      .eq("isActive", true)
      .maybeSingle();
    if (!coupon) return toast.error("That code isn't valid");
    await supabase.from("coupons").update({ userId: null }).eq("userId", user.id);
    const { error } = await supabase.from("coupons").update({ userId: user.id }).eq("id", coupon.id);
    if (error) return toast.error(error.message || "Could not apply that code");
    get().setCoupon(coupon);
    toast.success(`${coupon.discountPercentage}% off applied`);
  },

  removeCoupon: async () => {
    const user = currentUser();
    if (user) await supabase.from("coupons").update({ userId: null }).eq("userId", user.id);
    get().setCoupon(null);
  },
}));
