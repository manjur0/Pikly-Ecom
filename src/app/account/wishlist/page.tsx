import type { Metadata } from "next";
import { Suspense } from "react";
import { WishlistGrid } from "@/components/account/wishlist-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { getCustomerWishlist } from "@/lib/data/account";

export const metadata: Metadata = {
  title: "Wishlist",
};

async function WishlistContent() {
  const items = await getCustomerWishlist();
  return <WishlistGrid items={items} />;
}

export default function AccountWishlistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-3xl font-medium tracking-tight">
          Saved Wishlist
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pieces you&apos;ve saved—add directly to your bag anytime.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-72 w-full rounded-2xl" />}>
        <WishlistContent />
      </Suspense>
    </div>
  );
}
