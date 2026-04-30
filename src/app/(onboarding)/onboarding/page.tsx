"use client";

import { useState, useActionState } from "react";
import {
  createWorkspace,
  joinWorkspace,
  type WorkspaceActionState,
} from "@/actions/workspace.actions";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const initialState: WorkspaceActionState = {};

function OnboardingForm() {
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite");

  const [tab, setTab] = useState<"create" | "join">(
    inviteToken ? "join" : "create"
  );

  const [createState, createAction, createPending] = useActionState(
    createWorkspace,
    initialState
  );
  const [joinState, joinAction, joinPending] = useActionState(
    joinWorkspace,
    initialState
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "var(--background)" }}>
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="text-center">
          <div className="inline-flex items-center gap-3 mb-6">
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="8" fill="var(--primary)" />
              <rect x="8" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
              <rect x="17" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="8" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="17" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
            </svg>
            <span className="text-2xl font-bold">ProjectHub</span>
          </div>
          <h1 className="text-2xl font-bold">Get started</h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            Create a new workspace or join an existing one.
          </p>
        </div>

        {/* Tabs */}
        <div
          className="card p-1 flex gap-1"
          style={{ background: "var(--surface)" }}
        >
          <button
            type="button"
            onClick={() => setTab("create")}
            className="btn flex-1 text-sm"
            style={{
              background: tab === "create" ? "var(--card)" : "transparent",
              color: tab === "create" ? "var(--foreground)" : "var(--muted)",
              border: "none",
              borderRadius: "12px",
            }}
          >
            Create workspace
          </button>
          <button
            type="button"
            onClick={() => setTab("join")}
            className="btn flex-1 text-sm"
            style={{
              background: tab === "join" ? "var(--card)" : "transparent",
              color: tab === "join" ? "var(--foreground)" : "var(--muted)",
              border: "none",
              borderRadius: "12px",
            }}
          >
            Join workspace
          </button>
        </div>

        {/* Create workspace */}
        {tab === "create" ? (
          <form action={createAction} className="card p-6 space-y-4">
            <h2 className="font-semibold">Create a new workspace</h2>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Start fresh with a new workspace. You'll be the admin.
            </p>

            <div className="space-y-2">
              <label className="text-sm" style={{ color: "var(--muted)" }}>
                Workspace name
              </label>
              <input
                name="name"
                className="input"
                placeholder="My team's workspace"
                required
              />
            </div>

            {createState?.error ? (
              <p className="text-sm" style={{ color: "var(--danger)" }}>
                {createState.error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={createPending}
            >
              {createPending ? "Creating..." : "Create workspace →"}
            </button>
          </form>
        ) : null}

        {/* Join workspace */}
        {tab === "join" ? (
          <form action={joinAction} className="card p-6 space-y-4">
            <h2 className="font-semibold">Join a workspace</h2>
            <p className="text-sm" style={{ color: "var(--muted)" }}>
              Paste the invite link or token you received.
            </p>

            <div className="space-y-2">
              <label className="text-sm" style={{ color: "var(--muted)" }}>
                Invite token
              </label>
              <input
                name="token"
                className="input"
                placeholder="Paste invite token here"
                defaultValue={inviteToken || ""}
                required
              />
              <p className="text-xs" style={{ color: "var(--faint)" }}>
                The token is the part of the invite link after{" "}
                <code>?invite=</code>
              </p>
            </div>

            {joinState?.error ? (
              <p className="text-sm" style={{ color: "var(--danger)" }}>
                {joinState.error}
              </p>
            ) : null}

            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={joinPending}
            >
              {joinPending ? "Joining..." : "Join workspace →"}
            </button>
          </form>
        ) : null}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingForm />
    </Suspense>
  );
}