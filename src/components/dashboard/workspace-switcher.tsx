"use client";

import { useState } from "react";
import { switchWorkspace } from "@/actions/workspace.actions";

type WorkspaceOption = {
  workspaceId: string;
  workspaceName: string;
  role: string;
};

type Props = {
  current: WorkspaceOption;
  all: WorkspaceOption[];
};

export function WorkspaceSwitcher({ current, all }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[var(--surface)] px-4 py-3 text-left transition hover:bg-[var(--surface-offset)]"
      >
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {current.workspaceName}
          </p>
          <p className="text-xs text-[var(--muted)]">{current.role}</p>
        </div>

        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`flex-shrink-0 text-[var(--muted)] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--background)] shadow-lg">
          {all.map((ws) => (
            <form
              key={ws.workspaceId}
              action={switchWorkspace}
              onSubmit={() => setOpen(false)}
            >
              <input type="hidden" name="workspaceId" value={ws.workspaceId} />
              <button
                type="submit"
                className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-[var(--surface)] ${
                  ws.workspaceId === current.workspaceId
                    ? "bg-[var(--surface)]"
                    : ""
                }`}
              >
                <span className="truncate font-medium">
                  {ws.workspaceName}
                </span>
                <span className="flex-shrink-0 text-xs text-[var(--muted)]">
                  {ws.role}
                </span>
              </button>
            </form>
          ))}

          <div className="border-t border-[var(--border)] p-2">
            <a
              href="/onboarding"
              className="block rounded-xl px-3 py-2 text-sm text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
            >
              + Create or join workspace
            </a>
          </div>
        </div>
      )}
    </div>
  );
}