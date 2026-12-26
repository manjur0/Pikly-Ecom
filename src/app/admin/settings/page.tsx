import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsManager } from "@/components/admin/settings-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminSettingsData } from "@/lib/data/admin";

export const metadata: Metadata = {
  title: "Admin Settings",
};

async function SettingsContent() {
  const data = await getAdminSettingsData();
  return <SettingsManager settings={data.settings} zones={data.zones} />;
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Store &amp; Delivery Settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Restricted to admins. Configure BDT delivery zones, courier flags, and store metadata.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
