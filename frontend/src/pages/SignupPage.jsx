import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { button, field, label, textLink } from "../lib/ui";
import { useUserStore } from "../stores/useUserStore";
import AuthShell from "../components/AuthShell";
import Seo from "../components/Seo";

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", minLength: 6 },
  { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password", minLength: 6 },
];

export default function SignupPage() {
  const { user, signup, loading } = useUserStore();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });

  if (user) return <Navigate to={location.state?.from?.pathname ?? "/"} replace />;

  return (
    <AuthShell
      ground="starter"
      title="Join the grid"
      footer={
        <>
          Already riding with us?{" "}
          <Link viewTransition to="/login" state={location.state} className={textLink}>
            Log in
          </Link>
        </>
      }
    >
      <Seo title="Create an account" description="Create a Legxcy account." path="/signup" noindex />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          signup(form);
        }}
        className="space-y-5"
      >
        {fields.map(({ name, label: text, ...rest }) => (
          <div key={name}>
            <label htmlFor={`signup-${name}`} className={label}>{text}</label>
            <input
              id={`signup-${name}`}
              name={name}
              required
              value={form[name]}
              onChange={(e) => setForm((f) => ({ ...f, [name]: e.target.value }))}
              className={field}
              {...rest}
            />
          </div>
        ))}
        <button type="submit" disabled={loading} className={`${button.primary} w-full`}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}
