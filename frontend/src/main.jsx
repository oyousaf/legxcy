import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import App from "./App.jsx";
import Loader from "./components/Loader";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import "./index.css";

// Route modules load before the navigation commits, so the view transition
// cross-fades straight from the old page to the new one with no spinner between.
const page = (load, guard) => async () => {
  const { default: Page } = await load();
  if (!guard) return { Component: Page };
  return {
    Component: () => (
      <ProtectedRoute admin={guard === "admin"}>
        <Page />
      </ProtectedRoute>
    ),
  };
};

const router = createBrowserRouter([
  {
    Component: App,
    HydrateFallback: Loader,
    children: [
      { index: true, Component: HomePage },
      { path: "category/:category", lazy: page(() => import("./pages/CategoryPage")) },
      { path: "bike/:id", lazy: page(() => import("./pages/ProductPage")) },
      { path: "login", lazy: page(() => import("./pages/LoginPage")) },
      { path: "signup", lazy: page(() => import("./pages/SignupPage")) },
      { path: "forgot-password", lazy: page(() => import("./pages/ForgotPasswordPage")) },
      { path: "reset-password", lazy: page(() => import("./pages/ResetPasswordPage")) },
      { path: "cart", lazy: page(() => import("./pages/CartPage"), "user") },
      { path: "purchase-success", lazy: page(() => import("./pages/PurchaseSuccessPage"), "user") },
      { path: "purchase-cancel", lazy: page(() => import("./pages/PurchaseCancelPage"), "user") },
      { path: "secret-dashboard", lazy: page(() => import("./pages/AdminPage"), "admin") },
      { path: "*", lazy: page(() => import("./pages/NotFoundPage")) },
    ],
  },
]);

// Each page brings its own description and share tags, so drop the static ones.
document.querySelectorAll("[data-fallback]").forEach((tag) => tag.remove());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
