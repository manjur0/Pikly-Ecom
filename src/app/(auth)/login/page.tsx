import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/auth-forms";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign in",
};

const ERROR_MESSAGES: Record<string, string> = {
  account_blocked: "Your account is currently suspended. Contact support.",
  auth_callback_failed: "Authentication could not be completed. Please try again.",
  supabase_unconfigured:
    "Supabase URL and Publishable Key are not configured in .env.local yet.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const initialError = params.error
    ? ERROR_MESSAGES[params.error] ?? "Authentication failed."
    : undefined;

  return <LoginForm next={params.next} initialError={initialError} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-[440px] w-full max-w-md rounded-xl" />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
