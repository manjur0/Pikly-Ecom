import type { Metadata } from "next";
import { Suspense } from "react";
import { ReturnsManager } from "@/components/account/returns-manager";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerReturnsData } from "@/lib/data/account";

export const metadata: Metadata = {
  title: "Returns",
};

async function ReturnsContent() {
  const data = await getCustomerReturnsData();
  return (
    <ReturnsManager
      userId={data.userId}
      eligibleItems={data.eligibleItems}
      returnRequests={data.returnRequests}
    />
  );
}

export default function AccountReturnsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
      <ReturnsContent />
    </Suspense>
  );
}
