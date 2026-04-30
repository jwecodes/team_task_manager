import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Header } from "@/components/dashboard/header";
import { getCurrentWorkspaceMembership } from "@/lib/workspace";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { membership } = await getCurrentWorkspaceMembership();

  if (!membership) {
    redirect("/onboarding");
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] md:flex">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main className="mx-auto max-w-7xl p-6">{children}</main>
      </div>
    </div>
  );
}