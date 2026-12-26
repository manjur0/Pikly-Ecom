import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getSupabasePublicEnvOrNull } from "./env";

export function createPublicClient() {
  const env = getSupabasePublicEnvOrNull();
  if (!env) {
    return null;
  }

  return createClient<Database>(env.url, env.publishableKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
