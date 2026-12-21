import { Navigate, useLocation } from "react-router";
import { useUserStore } from "../stores/useUserStore";
import Loader from "./Loader";

export default function ProtectedRoute({ children, admin = false }) {
  const { user, profile, checkingAuth } = useUserStore();
  const location = useLocation();

  if (checkingAuth) return <Loader />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (admin && profile?.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
