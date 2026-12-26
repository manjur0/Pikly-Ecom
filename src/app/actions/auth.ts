"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getSafeRedirectPath } from "@/lib/auth/redirects";
import { getSiteUrl, getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

async function getActionOrigin(): Promise<string> {
  try {
    const headerStore = await headers();
    const origin = headerStore.get("origin");
    if (origin) {
      return new URL(origin).toString().replace(/\/$/, "");
    }
    const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
    if (host) {
      const proto = headerStore.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    // Fall back to configured site URL outside request headers context.
  }
  return getSiteUrl();
}

async function isOAuthProviderEnabled(provider: "google"): Promise<boolean | null> {
  const env = getSupabasePublicEnvOrNull();
  if (!env) return false;

  try {
    const res = await fetch(`${env.url}/auth/v1/settings`, {
      headers: { apikey: env.publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const settings = (await res.json()) as { external?: Record<string, boolean> };
    if (settings.external && provider in settings.external) {
      return Boolean(settings.external[provider]);
    }
  } catch {
    // Let Supabase handle the redirect if settings cannot be inspected.
  }

  return null;
}

export interface AuthActionResult {
  error?: string;
  message?: string;
}

export async function signInAction(
  input: LoginInput
): Promise<AuthActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid login details.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Invalid email or password." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_blocked")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profile?.is_blocked) {
    await supabase.auth.signOut();
    return {
      error: "Your account has been suspended. Please contact support.",
    };
  }

  const defaultDestination =
    profile?.role === "staff" || profile?.role === "admin"
      ? "/admin"
      : "/account";

  redirect(getSafeRedirectPath(parsed.data.next, defaultDestination));
}

export async function signUpAction(
  input: RegisterInput
): Promise<AuthActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
    };
  }

  const supabase = await createClient();
  const nextPath = getSafeRedirectPath(parsed.data.next, "/account");
  const emailRedirectTo = `${await getActionOrigin()}/auth/callback?next=${encodeURIComponent(
    nextPath
  )}`;

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo,
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session) {
    redirect(nextPath);
  }

  return {
    message:
      "Account created. Please check your email to verify your address before signing in.",
  };
}

export async function signInWithGoogleAction(
  next?: string
): Promise<AuthActionResult> {
  const providerEnabled = await isOAuthProviderEnabled("google");
  if (providerEnabled === false) {
    return {
      error:
        "Google sign-in is not enabled in Supabase yet. Enable Google under Authentication → Sign In / Providers in Supabase Dashboard, or sign in with Email & Password below.",
    };
  }

  const supabase = await createClient();
  const safeNext = getSafeRedirectPath(next, "/account");
  const redirectTo = `${await getActionOrigin()}/auth/callback?next=${encodeURIComponent(
    safeNext
  )}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
    },
  });

  if (error || !data.url) {
    return {
      error: error?.message ?? "Could not start Google sign-in.",
    };
  }

  redirect(data.url);
}

export async function forgotPasswordAction(
  input: ForgotPasswordInput
): Promise<AuthActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please enter a valid email.",
    };
  }

  const supabase = await createClient();
  const redirectTo = `${await getActionOrigin()}/auth/callback?next=/reset-password`;

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo }
  );

  if (error) {
    return { error: error.message };
  }

  return {
    message:
      "If an account exists for that email, a password reset link has been sent.",
  };
}

export async function resetPasswordAction(
  input: ResetPasswordInput
): Promise<AuthActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Invalid password.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/account");
}

export async function signOutAction(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
