import type { Metadata } from "next";
import { Suspense } from "react";
import { SecuritySettings } from "@/components/account/security-settings";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Security",
};

async function SecurityContent() {
  await requireUser("/account/security");
  return <SecuritySettings />;
}

export default function AccountSecurityPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 max-w-xl rounded-2xl" />}>
      <SecurityContent />
    </Suspense>
  );
}
