import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Reset password",
};

async function ResetPasswordContent() {
  await requireUser("/reset-password");
  return <ResetPasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[340px] w-full max-w-md rounded-xl" />}>
      <ResetPasswordContent />
    </Suspense>
  );
}
