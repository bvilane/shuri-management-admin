import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError("");

    const { data: allowed } = await supabase
      .from("admin_users")
      .select("email")
      .eq("email", email.toLowerCase().trim())
      .single();

    if (!allowed) {
      setError("This email is not authorised for admin access.");
      setLoading(false);
      return;
    }

    const { error: authError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin + "/",
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      setSent(true);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-background">
      <div className="w-full max-w-sm">
        <div className="text-center mb-12">
          <p className="font-mark text-bone/60">Shuri Management</p>
          <h1 className="mt-4 font-display text-4xl text-ivory">Admin</h1>
        </div>

        {sent ? (
          <div className="border border-border bg-card p-8 text-center">
            <p className="font-display text-2xl text-brown">Check your email.</p>
            <p className="mt-4 text-sm text-bone/60">
              We sent a login link to <span className="text-ivory">{email}</span>.
              Click it to continue.
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="border border-border bg-card p-8">
            <label className="block">
              <span className="font-mark text-bone/50 block mb-3">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@shurimanagement.com"
                className="w-full bg-transparent border-0 border-b border-border focus:border-brown outline-none py-3 text-ivory placeholder:text-bone/30 text-base transition-colors"
              />
            </label>

            {error && <p className="mt-4 text-sm text-danger">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="mt-8 w-full border border-brown/60 px-6 py-4 font-mark text-brown hover:bg-brown hover:text-background transition-colors duration-500 disabled:opacity-40"
            >
              {loading ? "Sending..." : "Send Login Link"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
