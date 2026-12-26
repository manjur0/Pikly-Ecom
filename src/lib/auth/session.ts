import "server-only";

import type { User } from "@supabase/supabase-js";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export interface CurrentSessionUser {
  user: User;
  profile: ProfileRow;
}

function getMetadataString(
  metadata: Record<string, unknown> | undefined,
  key: string
): string | null {
  const value = metadata?.[key];
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : null;
}

export async function getCurrentUser(): Promise<CurrentSessionUser | null> {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profile) {
    return { user, profile };
  }

  if (!profileError) {
    const metadata = user.user_metadata as Record<string, unknown> | undefined;
    const { data: created } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: user.id,
          full_name:
            getMetadataString(metadata, "full_name") ??
            getMetadataString(metadata, "name"),
          avatar_url: getMetadataString(metadata, "avatar_url"),
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .maybeSingle();

    if (created) {
      return { user, profile: created };
    }
  }

  return null;
}

export async function requireUser(nextPath = "/account"): Promise<CurrentSessionUser> {
  const session = await getCurrentUser();
  if (!session) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      redirect("/login?error=profile_unavailable");
    }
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
