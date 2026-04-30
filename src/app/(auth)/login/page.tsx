"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : error.message
      );
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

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
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Sign in to your account to continue
          </p>
        </div>

        {/* Form card */}
        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          {/* Error banner */}
          {error ? (
            <div
              className="rounded-xl p-4 text-sm"
              style={{
                background: "color-mix(in srgb, var(--danger) 10%, transparent)",
                border: "1px solid color-mix(in srgb, var(--danger) 25%, transparent)",
                color: "var(--danger)",
              }}
            >
              {error}
            </div>
          ) : null}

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
              autoFocus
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
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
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
                Signing in...
              </span>
            ) : (
              "Sign in →"
            )}
          </button>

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

          {/* Sign up link */}
          <p className="text-center text-sm" style={{ color: "var(--muted)" }}>
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold hover:underline"
              style={{ color: "var(--primary)" }}
            >
              Create one
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}