import { create } from "zustand";
import toast from "react-hot-toast";
import { supabase } from "../lib/supabase";

const errorMessage = (error) =>
  error?.message || error?.description || "Something went wrong";

// The catalogue is small, so it's loaded once and every page derives its view
// (featured, by drive type, single bike, recommendations) from this one list.
export const useProductStore = create((set, get) => ({
  products: [],
  status: "idle", // idle | loading | ready | error
  saving: false,

  fetchProducts: async ({ force = false } = {}) => {
    const { status } = get();
    if (!force && (status === "loading" || status === "ready")) return;
    set({ status: "loading" });
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("createdAt", { ascending: false });
    if (error) {
      set({ status: "error" });
      toast.error(errorMessage(error));
      return;
    }
    set({ products: data ?? [], status: "ready" });
  },

  // Admin mutations. Each resolves true on success so forms can reset.
  addProduct: async (product) => {
    set({ saving: true });
    try {
      const image = await uploadIfNew(product.image);
      const now = new Date().toISOString();
      const { error } = await supabase
        .from("products")
        .insert([{ ...product, image, createdAt: now, updatedAt: now }]);
      if (error) throw error;
      await get().fetchProducts({ force: true });
      toast.success("Bike added");
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      set({ saving: false });
    }
  },

  updateProduct: async (id, fields) => {
    set({ saving: true });
    const previous = get().products;
    try {
      const image = await uploadIfNew(fields.image);
      const update = { ...fields, ...(image && { image }), updatedAt: new Date().toISOString() };
      set({ products: previous.map((p) => (p.id === id ? { ...p, ...update } : p)) });
      const { error } = await supabase.from("products").update(update).eq("id", id);
      if (error) throw error;
      return true;
    } catch (error) {
      set({ products: previous });
      toast.error(errorMessage(error));
      return false;
    } finally {
      set({ saving: false });
    }
  },

  deleteProduct: async (id) => {
    const previous = get().products;
    set({ products: previous.filter((p) => p.id !== id) });
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      set({ products: previous });
      toast.error(errorMessage(error));
      return false;
    }
    toast.success("Bike removed");
    return true;
  },
}));

async function uploadIfNew(image) {
  if (!(image instanceof File)) return typeof image === "string" ? image : undefined;
  const { uploadImageToSupabase } = await import("../lib/supabaseStorage");
  const { publicUrl, error } = await uploadImageToSupabase(image);
  if (error) throw new Error("Image upload failed");
  return publicUrl;
}
