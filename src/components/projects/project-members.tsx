type Member = {
  id: string;
  role: "ADMIN" | "MEMBER";
  user: {
    id: string;
    fullName: string | null;
    email: string;
  };
};

export function ProjectMembers({ members }: { members: Member[] }) {
  return (
    <div className="card p-6">
      <h2 className="text-xl font-semibold">Team members</h2>
      <div className="mt-5 space-y-3">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between rounded-2xl bg-[var(--surface)] p-4"
          >
            <div>
              <p className="font-medium">
                {member.user.fullName || "Unnamed user"}
              </p>
              <p className="text-sm text-[var(--muted)]">{member.user.email}</p>
            </div>

            <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--muted)]">
              {member.role}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}