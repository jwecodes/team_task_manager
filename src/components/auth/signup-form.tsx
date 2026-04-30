"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function SignupForm() {
  const supabase = createClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setErrorMessage("");

    const redirectTo =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth/callback`
        : undefined;

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          full_name: fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setMessage("Check your email to confirm your account.");
  }

  return (
    <form onSubmit={handleSignup} className="card w-full max-w-md space-y-5 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Create account</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Start managing projects with your team.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="fullName" className="text-sm text-[var(--muted)]">
          Full name
        </label>
        <input
          id="fullName"
          type="text"
          className="input"
          placeholder="John Doe"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm text-[var(--muted)]">
          Email
        </label>
        <input
          id="email"
          type="email"
          className="input"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="text-sm text-[var(--muted)]">
          Password
        </label>
        <input
          id="password"
          type="password"
          className="input"
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      {message ? <p className="text-sm text-[var(--success)]">{message}</p> : null}
      {errorMessage ? (
        <p className="text-sm text-[var(--danger)]">{errorMessage}</p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={loading}>
        {loading ? "Creating..." : "Create account"}
      </button>
    </form>
  );
}