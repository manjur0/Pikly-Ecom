import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewsModerationTable } from "@/components/admin/care-managers";
import { Skeleton } from "@/components/ui/skeleton";
import { getAdminReviewsData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Admin Reviews" };

async function ReviewsContent() {
  const reviews = await getAdminReviewsData();
  return <ReviewsModerationTable reviews={reviews} />;
}

export default function AdminReviewsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">Reviews</h1>
        <p className="mt-1 text-sm text-muted-foreground">Moderate verified buyer reviews and feature highlights on Home.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <ReviewsContent />
      </Suspense>
    </div>
  );
}
