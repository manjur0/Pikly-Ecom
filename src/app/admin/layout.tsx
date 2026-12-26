import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";
import type { UserRole } from "@/types/database";

async function AdminLayoutContent({ children }: { children: ReactNode }) {
  const session = await getCurrentUser().catch(() => null);
  const role: UserRole = session?.profile.role ?? "staff";

  const summary = session ? (
    <div className="rounded-xl bg-card p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-medium text-foreground">
          {session.profile.full_name || "Operator"}
        </span>
        <Badge className="bg-black text-[10px] capitalize text-white">
          {session.profile.role}
        </Badge>
      </div>
      <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
        {session.user.email}
      </div>
    </div>
  ) : null;

  return (
    <AdminShell role={role} userSummary={summary}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<Skeleton className="min-h-screen w-full" />}>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}
