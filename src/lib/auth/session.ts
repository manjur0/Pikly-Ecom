import "server-only";

import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export interface CurrentSessionUser {
  user: User;
  profile: ProfileRow;
}

export async function getCurrentUser(): Promise<CurrentSessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile) {
    return null;
  }

  return { user, profile };
}

export async function requireUser(nextPath = "/account"): Promise<CurrentSessionUser> {
  const session = await getCurrentUser();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  if (session.profile.is_blocked) {
    redirect("/login?error=account_blocked");
  }
  return session;
}

export async function requireStaff(nextPath = "/admin"): Promise<CurrentSessionUser> {
  const session = await requireUser(nextPath);
  if (session.profile.role !== "staff" && session.profile.role !== "admin") {
    redirect("/");
  }
  return session;
}

export async function requireAdmin(nextPath = "/admin/settings"): Promise<CurrentSessionUser> {
  const session = await requireStaff(nextPath);
  if (session.profile.role !== "admin") {
    redirect("/admin");
  }
  return session;
}
