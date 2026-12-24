import { useState } from "react";
import { Link } from "react-router";
import { button, field, label, textLink } from "../lib/ui";
import { useUserStore } from "../stores/useUserStore";
import AuthShell from "../components/AuthShell";
import Seo from "../components/Seo";

export default function ForgotPasswordPage() {
  const { requestPasswordReset, loading } = useUserStore();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (await requestPasswordReset(email)) setSentTo(email);
  };

  return (
    <AuthShell
      ground="trail"
      title="Lost your key?"
      footer={
        <>
          Remembered it?{" "}
          <Link viewTransition to="/login" className={textLink}>
            Log in
          </Link>
        </>
      }
    >
      <Seo title="Reset your password" description="Get a link to reset your Legxcy password." path="/forgot-password" noindex />
      {sentTo ? (
        <div role="status">
          <h2 className="text-xl font-bold">Check your inbox</h2>
          <p className="mt-2 wrap-break-word">
            If there&rsquo;s an account for <strong>{sentTo}</strong>, a reset link is on its way. It can take a few minutes, so check your spam folder too.
          </p>
          <button type="button" onClick={() => setSentTo(null)} className={`${textLink} mt-4 min-h-11`}>
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <p>Enter your email and we&rsquo;ll send you a link to choose a new password.</p>
          <div>
            <label htmlFor="reset-email" className={label}>Email</label>
            <input id="reset-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </div>
          <button type="submit" disabled={loading} className={`${button.primary} w-full`}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
