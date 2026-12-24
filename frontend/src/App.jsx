import { Suspense, useEffect } from "react";
import { Outlet, ScrollRestoration } from "react-router";
import { MotionConfig } from "motion/react";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/react";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import ScrollTopButton from "./components/ScrollTopButton";
import Snowfall from "./components/Snowfall";

import { useUserStore } from "./stores/useUserStore";
import { useCartStore } from "./stores/useCartStore";
import { useProductStore } from "./stores/useProductStore";

export default function App() {
  const user = useUserStore((s) => s.user);
  const checkAuth = useUserStore((s) => s.checkAuth);
  const getCartItems = useCartStore((s) => s.getCartItems);
  const fetchProducts = useProductStore((s) => s.fetchProducts);

  useEffect(() => {
    checkAuth();
    fetchProducts();
  }, [checkAuth, fetchProducts]);

  useEffect(() => {
    getCartItems();
  }, [user, getCartItems]);

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main"
        className="sr-only z-60 rounded-full bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Snowfall />
      <Header />
      <main id="main" tabIndex={-1} className="relative z-10 min-h-screen pt-18 outline-hidden">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ScrollTopButton />
      <ScrollRestoration />
      <Toaster
        position="bottom-left"
        toastOptions={{
          className: "rounded-full! bg-ink! px-5! text-white! font-semibold!",
          success: { iconTheme: { primary: "#25b8a3", secondary: "#00211e" } },
          error: { iconTheme: { primary: "#ff6f3f", secondary: "#00211e" } },
        }}
      />
      <Analytics />
    </MotionConfig>
  );
}
