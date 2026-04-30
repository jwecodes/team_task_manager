import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function getCurrentUserRecord() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const dbUser = await prisma.user.upsert({
    where: { id: user.id },
    update: {
      email: user.email ?? "",
      fullName:
        (user.user_metadata?.full_name as string | undefined) ?? null,
    },
    create: {
      id: user.id,
      email: user.email ?? "",
      fullName:
        (user.user_metadata?.full_name as string | undefined) ?? null,
    },
  });

  return dbUser;
}