import type { Metadata } from "next";
import { Suspense } from "react";
import { ReviewsManager } from "@/components/account/reviews-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerReviewsData } from "@/lib/data/account";

export const metadata: Metadata = {
  title: "My Reviews",
};

async function ReviewsContent() {
  const data = await getCustomerReviewsData();
  return (
    <ReviewsManager
      userId={data.userId}
      eligibleItems={data.eligibleItems}
      reviews={data.reviews}
    />
  );
}

export default function AccountReviewsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
      <ReviewsContent />
    </Suspense>
  );
}
