import { Suspense, type ReactNode } from "react";
import { AccountShell } from "@/components/account/account-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth/session";

async function SidebarUserSummary() {
  const session = await getCurrentUser().catch(() => null);
  if (!session) return null;

  return (
    <div className="rounded-xl bg-card p-3 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-medium text-foreground">
          {session.profile.full_name || "Pikly Customer"}
        </span>
        <Badge variant="secondary" className="text-[10px] capitalize">
          {session.profile.role}
        </Badge>
      </div>
      <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
        {session.user.email}
      </div>
    </div>
  );
}

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <AccountShell
        userSummary={
          <Suspense fallback={<Skeleton className="h-14 w-full rounded-xl" />}>
            <SidebarUserSummary />
          </Suspense>
        }
      >
        {children}
      </AccountShell>
    </Suspense>
  );
}
