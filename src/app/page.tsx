import Link from "next/link";

export default function HomePage() {
  return (
    <main className="app-shell flex min-h-screen items-center justify-center px-6">
      <div className="card w-full max-w-3xl p-8 md:p-12">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-[var(--muted)]">
          ProjectHub
        </p>
        <h1 className="mb-4 text-4xl font-semibold text-[var(--foreground)]">
          Manage projects, tasks, and team progress in one place.
        </h1>
        <p className="mb-8 max-w-2xl text-[var(--muted)]">
          Built with Next.js, Supabase Auth, Supabase Postgres, and Prisma.
        </p>

        <div className="flex flex-wrap gap-4">
          <Link href="/signup" className="btn btn-primary">
            Create account
          </Link>
          <Link href="/login" className="btn btn-secondary">
            Login
          </Link>
        </div>
      </div>
    </main>
  );
}