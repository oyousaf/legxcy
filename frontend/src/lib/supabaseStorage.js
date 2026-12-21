import { supabase } from "./supabase";

const BUCKET = "product-images";

export async function uploadImageToSupabase(file) {
  try {
    const ext = file.name?.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
    const path = `${crypto.randomUUID()}${ext.toLowerCase()}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type || "image/jpeg" });
    if (error) return { error };
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return { publicUrl: data.publicUrl };
  } catch (error) {
    return { error };
  }
}
