"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  applyCouponAction,
  removeCartItemAction,
  syncCartItemAction,
} from "@/app/actions/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCartStore } from "@/features/cart/cart-store";
import { formatBDT } from "@/lib/format";

export default function CartPage() {
  const [couponInput, setCouponInput] = useState("");
  const [isApplying, startTransition] = useTransition();

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const discountAmount = useCartStore((s) => s.discountAmount);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const estimatedTotal = Math.max(subtotal - discountAmount, 0);

  function handleQty(variantId: string, delta: number) {
    const existing = items.find((i) => i.variantId === variantId);
    if (!existing) return;
    const nextQty = existing.qty + delta;
    updateQty(variantId, delta);
    if (nextQty <= 0) {
      void removeCartItemAction(variantId);
    } else {
      void syncCartItemAction({ variantId, qty: nextQty });
    }
  }

  function handleRemove(variantId: string) {
    removeItem(variantId);
    void removeCartItemAction(variantId);
  }

  function handleCouponSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    startTransition(async () => {
      const res = await applyCouponAction({
        code: couponInput,
        items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      });
      if (res.error) {
        toast.error(res.error);
      } else if (res.code) {
        setCoupon(res.code, res.discount ?? 0);
        setCouponInput("");
        toast.success(`Coupon ${res.code} applied`);
      }
    });
  }

  return (
    <main className="pikly-container py-12 md:py-16">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-medium">
          <span className="size-1.5 rounded-full bg-black" aria-hidden />
          Shopping Bag
        </span>
        <h1 className="font-heading text-3xl font-medium tracking-tight sm:text-4xl">
          Your Bag
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-card/70 px-6 py-16 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-white">
            <ShoppingBag className="size-5 text-muted-foreground" />
          </div>
          <h2 className="mt-4 font-heading text-2xl font-medium">
            Your bag is empty
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Browse our latest men&apos;s, women&apos;s, and children&apos;s
            collections to add pieces.
          </p>
          <Button asChild className="mt-6 h-10 px-6">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.variantId}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-4 ring-1 ring-border/70 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={84}
                    height={84}
                    className="size-20 rounded-xl bg-card object-cover"
                  />
                  <div>
                    <Link
                      href={`/shop/${item.productSlug}`}
                      className="font-heading text-base font-medium hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Color: {item.color} · Size: {item.size}
                    </p>
                    <p className="mt-1.5 text-sm font-medium">
                      {formatBDT(item.unitPrice)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex h-9 items-center rounded-full border border-border bg-background px-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleQty(item.variantId, -1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-8 text-center text-xs font-medium">
                      {item.qty}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleQty(item.variantId, 1)}
                      aria-label="Increase quantity"
                    >
                      <Plus className="size-3" />
                    </Button>
                  </div>

                  <div className="w-24 text-right text-sm font-semibold">
                    {formatBDT(item.unitPrice * item.qty)}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => handleRemove(item.variantId)}
                    aria-label="Remove item"
                  >
                    <Trash2 className="size-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Panel */}
          <aside className="h-fit rounded-2xl bg-card p-6 lg:col-span-4">
            <h2 className="font-heading text-xl font-medium">Order summary</h2>

            <div className="mt-5">
              {couponCode ? (
                <div className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Tag className="size-3.5" />
                    {couponCode} (-{formatBDT(discountAmount)})
                  </span>
                  <button
                    type="button"
                    onClick={clearCoupon}
                    aria-label="Clear coupon"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (e.g. PIKLY10)"
                    className="h-10 bg-white text-xs"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    disabled={isApplying}
                    className="h-10 bg-white px-4 text-xs"
                  >
                    Apply
                  </Button>
                </form>
              )}
            </div>

            <Separator className="my-5" />

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span>{formatBDT(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-foreground">
                  <span>Discount</span>
                  <span>-{formatBDT(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Delivery</span>
                <span>Calculated at checkout (৳80–৳150)</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-heading text-base font-semibold">
                <span>Estimated total</span>
                <span>{formatBDT(estimatedTotal)}</span>
              </div>
            </div>

            <Button asChild className="mt-6 h-11 w-full text-sm">
              <Link href="/checkout">
                Proceed to Checkout
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </aside>
        </div>
      )}
    </main>
  );
}
