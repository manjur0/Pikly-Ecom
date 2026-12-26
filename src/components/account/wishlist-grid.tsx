"use client";

import Image from "next/image";
import Link from "next/link";
import { useTransition } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { removeWishlistAction } from "@/app/actions/account";
import { syncCartItemAction } from "@/app/actions/cart";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/features/cart/cart-store";
import type { WishlistItemDetail } from "@/lib/data/account";
import { formatBDT } from "@/lib/format";

export function WishlistGrid({ items }: { items: WishlistItemDetail[] }) {
  const [isPending, startTransition] = useTransition();
  const addItem = useCartStore((s) => s.addItem);

  function handleAddToBag(item: WishlistItemDetail) {
    if (!item.defaultVariant || item.defaultVariant.stock <= 0) {
      toast.error("All variants for this product are currently out of stock.");
      return;
    }

    addItem({
      variantId: item.defaultVariant.id,
      productSlug: item.slug,
      name: item.name,
      size: item.defaultVariant.size,
      color: item.defaultVariant.color,
      unitPrice: item.defaultVariant.unitPrice,
      image: item.image,
      qty: 1,
    });
    void syncCartItemAction({ variantId: item.defaultVariant.id, qty: 1 });
    toast.success(`${item.name} added to bag`);
  }

  function handleRemove(wishlistId: string) {
    startTransition(async () => {
      const res = await removeWishlistAction(wishlistId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success(res.message ?? "Removed from wishlist");
      }
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-card/70 p-12 text-center">
        <p className="font-heading text-xl font-medium">
          Your wishlist is empty
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Save pieces you love while browsing to quickly add them to your bag
          later.
        </p>
        <Button asChild className="mt-5 h-10 px-6 text-xs">
          <Link href="/shop">Explore Shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article
          key={item.wishlistId}
          className="flex flex-col justify-between rounded-2xl bg-white p-4 ring-1 ring-border"
        >
          <div>
            <Link
              href={`/shop/${item.slug}`}
              className="block overflow-hidden rounded-xl bg-card"
            >
              <AspectRatio ratio={4 / 4.2}>
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                />
              </AspectRatio>
            </Link>

            <div className="mt-3 space-y-1">
              <Link
                href={`/shop/${item.slug}`}
                className="line-clamp-1 font-heading text-base font-medium hover:underline"
              >
                {item.name}
              </Link>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{formatBDT(item.price)}</span>
                {item.comparePrice && item.comparePrice > item.price && (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatBDT(item.comparePrice)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              className="h-9 flex-1 text-xs"
              onClick={() => handleAddToBag(item)}
            >
              <ShoppingBag className="mr-1.5 size-3.5" />
              Add to bag
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={isPending}
              onClick={() => handleRemove(item.wishlistId)}
              aria-label={`Remove ${item.name} from wishlist`}
              className="size-9 rounded-full bg-white"
            >
              <Trash2 className="size-3.5 text-muted-foreground" />
            </Button>
          </div>
        </article>
      ))}
    </div>
  );
}
