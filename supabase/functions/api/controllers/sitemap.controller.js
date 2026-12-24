import { supabase } from "../lib/supabase.js";

const SITE_URL = Deno.env.get("CLIENT_URL");
const PAGES = ["/", "/category/all", "/category/mid", "/category/hub"];

// Built from the catalogue, so a bike added in the dashboard is listed without a deploy.
export const sitemap = async (_req, res) => {
  const { data, error } = await supabase.from("products").select("id, updatedAt").order("name");
  if (error) {
    console.error("Sitemap failed:", error);
    return res.status(500).send("Sitemap unavailable");
  }

  const urls = [
    ...PAGES.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`),
    ...data.map((b) => `  <url><loc>${SITE_URL}/bike/${b.id}</loc><lastmod>${new Date(b.updatedAt).toISOString()}</lastmod></url>`),
  ];
  res.set("Content-Type", "application/xml; charset=utf-8");
  res.set("Cache-Control", "public, max-age=0, s-maxage=3600");
  return res.status(200).send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`
  );
};
