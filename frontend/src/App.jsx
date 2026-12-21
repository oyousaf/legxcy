import { Suspense, lazy, useEffect } from "react";
import { Route, Routes } from "react-router";
import { MotionConfig } from "motion/react";
import { Toaster } from "react-hot-toast";
import { Analytics } from "@vercel/analytics/react";

import Header from "./components/Header";
import Footer from "./components/Footer";
import Loader from "./components/Loader";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import ScrollTopButton from "./components/ScrollTopButton";
import HomePage from "./pages/HomePage";

import { useUserStore } from "./stores/useUserStore";
import { useCartStore } from "./stores/useCartStore";
import { useProductStore } from "./stores/useProductStore";

const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const ProductPage = lazy(() => import("./pages/ProductPage"));
const CartPage = lazy(() => import("./pages/CartPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const PurchaseSuccessPage = lazy(() => import("./pages/PurchaseSuccessPage"));
const PurchaseCancelPage = lazy(() => import("./pages/PurchaseCancelPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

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
      <ScrollToTop />
      <Header />
      <main id="main" tabIndex={-1} className="min-h-screen pt-16 outline-hidden">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/category/:category" element={<CategoryPage />} />
            <Route path="/bike/:id" element={<ProductPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/cart" element={<ProtectedRoute><CartPage /></ProtectedRoute>} />
            <Route path="/purchase-success" element={<ProtectedRoute><PurchaseSuccessPage /></ProtectedRoute>} />
            <Route path="/purchase-cancel" element={<ProtectedRoute><PurchaseCancelPage /></ProtectedRoute>} />
            <Route path="/secret-dashboard" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <ScrollTopButton />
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
