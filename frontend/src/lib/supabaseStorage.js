import { FULL, SMALL, smallName } from "./photo";
import { supabase } from "./supabase";

const bucket = supabase.storage.from("product-images");

async function toWebp(bitmap, maxWidth) {
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  // Browsers that can't write WebP quietly hand back a PNG.
  return blob?.type === "image/webp" ? blob : null;
}

async function upload(path, body, contentType) {
  const { error } = await bucket.upload(path, body, { contentType, cacheControl: "31536000" });
  if (error) throw error;
}

export async function uploadImageToSupabase(file) {
  try {
    const id = crypto.randomUUID();
    const bitmap = await createImageBitmap(file);
    const [full, small] = await Promise.all([toWebp(bitmap, FULL), toWebp(bitmap, SMALL)]);

    let path;
    if (full && small) {
      path = `${id}-photo.webp`;
      // The small copy goes first, so a saved photo always has one.
      await upload(smallName(path), small, "image/webp");
      await upload(path, full, "image/webp");
    } else {
      const ext = file.name?.includes(".") ? file.name.slice(file.name.lastIndexOf(".")) : "";
      path = `${id}${ext.toLowerCase()}`;
      await upload(path, file, file.type || "image/jpeg");
    }
    return { publicUrl: bucket.getPublicUrl(path).data.publicUrl };
  } catch (error) {
    return { error };
  }
}
