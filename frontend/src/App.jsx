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
        className="sr-only z-60 bg-volt px-4 py-3 font-semibold text-ink focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      <Snowfall />
      <Header />
      <main id="main" tabIndex={-1} className="relative z-10 min-h-screen pt-16 outline-hidden">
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
          className: "rounded-xs! border! border-ink-line! bg-ink-deep! text-bone! text-sm!",
          success: { iconTheme: { primary: "#d4ff3a", secondary: "#003632" } },
          error: { iconTheme: { primary: "#ff8a6b", secondary: "#003632" } },
        }}
      />
      <Analytics />
    </MotionConfig>
  );
}
