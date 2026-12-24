import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { button, field, label, textLink } from "../lib/ui";
import { useUserStore } from "../stores/useUserStore";
import AuthShell from "../components/AuthShell";
import Seo from "../components/Seo";

export default function LoginPage() {
  const { user, login, loading } = useUserStore();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (user) return <Navigate to={location.state?.from?.pathname ?? "/"} replace />;

  return (
    <AuthShell
      ground="send"
      title="Log in"
      footer={
        <>
          New here?{" "}
          <Link viewTransition to="/signup" state={location.state} className={textLink}>
            Create an account
          </Link>
        </>
      }
    >
      <Seo title="Log in" description="Log in to your Legxcy account." path="/login" noindex />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          login(email, password);
        }}
        className="space-y-5"
      >
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="password" className={label}>Password</label>
          <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          {/* Local only until Supabase can email visitors: its built-in sender refuses them. */}
          {import.meta.env.DEV && (
            <Link viewTransition to="/forgot-password" className={`${textLink} mt-1 inline-flex min-h-11 items-center text-sm`}>
              Forgot your password?
            </Link>
          )}
        </div>
        <button type="submit" disabled={loading} className={`${button.primary} w-full`}>
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthShell>
  );
}
