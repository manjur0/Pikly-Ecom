import type { Metadata } from "next";
import { Suspense } from "react";
import { MessagesInboxTable } from "@/components/admin/care-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminMessagesData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Messages" };

async function MessagesContent() {
  const messages = await getAdminMessagesData();
  return <MessagesInboxTable messages={messages} />;
}

export default function AdminMessagesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Contact Inbox</h1>
        <p className="mt-1 text-sm text-muted-foreground">Respond to storefront inquiries and track message status.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <MessagesContent />
      </Suspense>
    </div>
  );
}
