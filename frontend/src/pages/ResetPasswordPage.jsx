import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { button, field, label } from "../lib/ui";
import { useUserStore } from "../stores/useUserStore";
import AuthShell from "../components/AuthShell";
import Loader from "../components/Loader";
import Seo from "../components/Seo";

// The emailed link logs the person in, so having a user here means the link
// worked. Without one it has expired or already been used.
export default function ResetPasswordPage() {
  const { user, checkingAuth, setPassword, loading } = useUserStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  if (checkingAuth) return <Loader />;

  const submit = async (e) => {
    e.preventDefault();
    if (await setPassword(form)) navigate("/", { replace: true, viewTransition: true });
  };

  return (
    <AuthShell ground={user ? "send" : "trail"} title={user ? "New key" : "Link expired"}>
      <Seo title="Choose a new password" description="Choose a new Legxcy password." path="/reset-password" noindex />
      {user ? (
        <form onSubmit={submit} className="space-y-5">
          <p className="wrap-break-word">For <strong>{user.email}</strong></p>
          <div>
            <label htmlFor="new-password" className={label}>New password</label>
            <input id="new-password" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set("password")} className={field} />
          </div>
          <div>
            <label htmlFor="confirm-password" className={label}>Confirm new password</label>
            <input id="confirm-password" type="password" required minLength={6} autoComplete="new-password" value={form.confirmPassword} onChange={set("confirmPassword")} className={field} />
          </div>
          <button type="submit" disabled={loading} className={`${button.primary} w-full`}>
            {loading ? "Saving…" : "Save new password"}
          </button>
        </form>
      ) : (
        <>
          <p>Reset links work once and only for a short time. Ask for a new one and use the latest email.</p>
          <Link viewTransition to="/forgot-password" className={`${button.primary} mt-6 w-full`}>
            Get a new link
          </Link>
        </>
      )}
    </AuthShell>
  );
}
