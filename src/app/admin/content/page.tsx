import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteContentManager } from "@/components/admin/marketing-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminContentData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Content" };

async function ContentBody() {
  const rows = await getAdminContentData();
  return <SiteContentManager rows={rows} />;
}

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Site Content</h1>
        <p className="mt-1 text-sm text-muted-foreground">Update announcement bar, hero copy, contact info, FAQs, and policy blocks.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <ContentBody />
      </Suspense>
    </div>
  );
}
