import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// In dev, /api goes to the deployed Supabase edge function, exactly as the
// Vercel rewrite in vercel.json does in production.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: { include: ["tests/**/*.test.js"] },
  server: {
    proxy: {
      "/sitemap.xml": {
        target: "https://gahuehdogqiaikmhtrkj.supabase.co",
        changeOrigin: true,
        rewrite: () => "/functions/v1/api/sitemap.xml",
      },
      "/api": {
        target: "https://gahuehdogqiaikmhtrkj.supabase.co",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/functions/v1/api"),
      },
    },
  },
});
