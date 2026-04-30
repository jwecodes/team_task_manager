"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: "8+ characters", pass: password.length >= 8 },
    { label: "Number", pass: /\d/.test(password) },
    { label: "Uppercase", pass: /[A-Z]/.test(password) },
  ];
  const score = checks.filter((c) => c.pass).length;
  const colors = ["var(--danger)", "var(--warning)", "var(--success)"];
  const labels = ["Weak", "Fair", "Strong"];

  if (!password) return null;

  return (
    <div className="space-y-2 pt-1">
      {/* Strength bars */}
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              background:
                i < score ? colors[score - 1] : "var(--surface-offset)",
            }}
          />
        ))}
      </div>
      {/* Checks row */}
      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-3">
          {checks.map((c) => (
            <span
              key={c.label}
              className="text-xs"
              style={{ color: c.pass ? "var(--success)" : "var(--faint)" }}
            >
              {c.pass ? "✓ " : "○ "}
              {c.label}
            </span>
          ))}
        </div>
        {score > 0 ? (
          <span
            className="text-xs font-semibold"
            style={{ color: colors[score - 1] }}
          >
            {labels[score - 1]}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function SignupPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate() {
    if (!fullName.trim()) return "Full name is required";
    if (!email.trim()) return "Email is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (password !== confirmPassword) return "Passwords do not match";
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess(true);
    setLoading(false);
  }

  /* ── Success screen ───────────────────────── */
  if (success) {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ background: "var(--background)" }}
      >
        <div className="w-full max-w-md text-center space-y-4">
          <div
            className="inline-flex h-16 w-16 items-center justify-center rounded-full mx-auto"
            style={{
              background:
                "color-mix(in srgb, var(--success) 15%, transparent)",
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              style={{ color: "var(--success)" }}
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold">Check your email</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            We sent a confirmation link to{" "}
            <span
              className="font-semibold"
              style={{ color: "var(--foreground)" }}
            >
              {email}
            </span>
            . Click the link to activate your account.
          </p>
          <p className="text-xs" style={{ color: "var(--faint)" }}>
            Didn&apos;t receive it? Check your spam folder or{" "}
            <button
              type="button"
              onClick={() => setSuccess(false)}
              className="underline"
              style={{ color: "var(--primary)" }}
            >
              try again
            </button>
            .
          </p>
          <Link
            href="/login"
            className="btn btn-secondary inline-flex mt-2"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    );
  }

  /* ── Signup form ──────────────────────────── */
  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "var(--background)" }}
    >
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-8">
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--primary)" />
              <rect x="8" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
              <rect x="17" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="8" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="17" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
            </svg>
            <span className="text-2xl font-bold">ProjectHub</span>
          </div>
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Get started with ProjectHub for free
          </p>
        </div>

        {/* Form card */}
        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          {/* Error banner */}
          {error ? (
            <div
              className="rounded-xl p-4 text-sm"
              style={{
                background:
                  "color-mix(in srgb, var(--danger) 10%, transparent)",
                border:
                  "1px solid color-mix(in srgb, var(--danger) 25%, transparent)",
                color: "var(--danger)",
              }}
            >
              {error}
            </div>
          ) : null}

          {/* Full name */}
          <div className="space-y-2">
            <label
              htmlFor="fullName"
              className="text-sm font-medium"
              style={{ color: "var(--muted)" }}
            >
              Full name
            </label>
            <input
              id="fullName"
              type="text"
              className="input"
              placeholder="Jane Smith"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              autoComplete="name"
              autoFocus
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-medium"
              style={{ color: "var(--muted)" }}
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="text-sm font-medium"
              style={{ color: "var(--muted)" }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            <PasswordStrength password={password} />
          </div>

          {/* Confirm password */}
          <div className="space-y-2">
            <label
              htmlFor="confirmPassword"
              className="text-sm font-medium"
              style={{ color: "var(--muted)" }}
            >
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="input"
              placeholder="Repeat your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              style={
                confirmPassword && confirmPassword !== password
                  ? { borderColor: "var(--danger)" }
                  : confirmPassword && confirmPassword === password
                  ? { borderColor: "var(--success)" }
                  : {}
              }
            />
            {confirmPassword && confirmPassword !== password ? (
              <p className="text-xs" style={{ color: "var(--danger)" }}>
                Passwords do not match
              </p>
            ) : null}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary w-full"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Creating account...
              </span>
            ) : (
              "Create account →"
            )}
          </button>

          <p className="text-center text-xs" style={{ color: "var(--faint)" }}>
            By signing up you agree to our terms of service and privacy policy.
          </p>

          {/* Divider */}
          <div className="relative flex items-center gap-3">
            <div
              className="flex-1 border-t"
              style={{ borderColor: "var(--border)" }}
            />
            <span className="text-xs" style={{ color: "var(--faint)" }}>
              or
            </span>
            <div
              className="flex-1 border-t"
              style={{ borderColor: "var(--border)" }}
            />
          </div>

          <p className="text-center text-sm" style={{ color: "var(--muted)" }}>
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold hover:underline"
              style={{ color: "var(--primary)" }}
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}