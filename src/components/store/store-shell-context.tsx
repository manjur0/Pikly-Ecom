"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import {
  applyCouponAction,
  mergeGuestCartAction,
  removeCartItemAction,
  syncCartItemAction,
} from "@/app/actions/cart";
import { toggleWishlistAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCartStore, type CartItem } from "@/features/cart/cart-store";
import type { BlogPostRow, StorefrontProduct } from "@/lib/data/fallback-catalog";
import { formatBDT } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";

export type PreviewCartItem = CartItem;

interface StoreShellContextValue {
  openSearch: () => void;
  openCart: () => void;
  addToPreviewCart: (item: CartItem, options?: { openDrawer?: boolean }) => void;
  cartCount: number;
  wishlistSlugs: string[];
  toggleWishlist: (slug: string, name: string, productId?: string) => void;
}

const StoreShellContext = createContext<StoreShellContextValue | null>(null);

export function useStoreShell() {
  const ctx = useContext(StoreShellContext);
  if (!ctx) {
    throw new Error("useStoreShell must be used inside StoreShellProvider");
  }
  return ctx;
}

export function StoreShellProvider({
  children,
  products,
  blogPosts,
}: {
  children: ReactNode;
  products: StorefrontProduct[];
  blogPosts: BlogPostRow[];
}) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [isApplyingCoupon, startCouponTransition] = useTransition();

  const items = useCartStore((s) => s.items);
  const couponCode = useCartStore((s) => s.couponCode);
  const discountAmount = useCartStore((s) => s.discountAmount);
  const addItem = useCartStore((s) => s.addItem);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const setCoupon = useCartStore((s) => s.setCoupon);
  const clearCoupon = useCartStore((s) => s.clearCoupon);

  // Merge guest cart into DB cart automatically when user is authenticated
  useEffect(() => {
    if (!getSupabasePublicEnvOrNull() || items.length === 0) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        void mergeGuestCartAction(
          items.map((i) => ({ variantId: i.variantId, qty: i.qty }))
        );
      }
    });
  }, [items]);

  const cartCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [items]
  );

  const estimatedTotal = Math.max(subtotal - discountAmount, 0);

  function addToPreviewCart(
    item: CartItem,
    options: { openDrawer?: boolean } = { openDrawer: true }
  ) {
    const existing = items.find((e) => e.variantId === item.variantId);
    const nextQty = Math.min(20, (existing?.qty ?? 0) + item.qty);
    addItem(item);
    void syncCartItemAction({ variantId: item.variantId, qty: nextQty });
    toast.success(`${item.name} added to bag`);
    if (options.openDrawer !== false) {
      setCartOpen(true);
    }
  }

  function handleQtyChange(variantId: string, delta: number) {
    const existing = items.find((e) => e.variantId === variantId);
    if (!existing) return;
    const nextQty = existing.qty + delta;
    updateQty(variantId, delta);
    if (nextQty <= 0) {
      void removeCartItemAction(variantId);
    } else {
      void syncCartItemAction({ variantId, qty: nextQty });
    }
  }

  function handleRemoveItem(variantId: string) {
    removeItem(variantId);
    void removeCartItemAction(variantId);
  }

  function handleApplyCoupon(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    startCouponTransition(async () => {
      const result = await applyCouponAction({
        code: couponInput,
        items: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
      });
      if (result.error) {
        toast.error(result.error);
      } else if (result.code) {
        setCoupon(result.code, result.discount ?? 0);
        setCouponInput("");
        toast.success(`Coupon ${result.code} applied`);
      }
    });
  }

  function toggleWishlist(slug: string, name: string, productId?: string) {
    setWishlistSlugs((prev) => {
      const exists = prev.includes(slug);
      toast.success(
        exists ? `Removed ${name} from wishlist` : `Saved ${name} to wishlist`
      );
      return exists ? prev.filter((item) => item !== slug) : [...prev, slug];
    });
    if (productId && getSupabasePublicEnvOrNull()) {
      void toggleWishlistAction(productId);
    }
  }

  return (
    <StoreShellContext.Provider
      value={{
        openSearch: () => setSearchOpen(true),
        openCart: () => setCartOpen(true),
        addToPreviewCart,
        cartCount,
        wishlistSlugs,
        toggleWishlist,
      }}
    >
      {children}

      {/* Global Instant Search Dialog */}
      <CommandDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        title="Search Pikly"
        description="Search products, categories, and style stories."
      >
        <CommandInput placeholder="Search shirts, linen, blazers, or stories..." />
        <CommandList>
          <CommandEmpty>No matching items found.</CommandEmpty>
          <CommandGroup heading="Products">
            {products.map((product) => (
              <CommandItem
                key={product.id}
                value={`${product.name} ${product.category?.name ?? ""} ${product.material ?? ""}`}
                onSelect={() => {
                  setSearchOpen(false);
                  router.push(`/shop/${product.slug}`);
                }}
                className="flex items-center justify-between"
              >
                <span>{product.name}</span>
                <span className="text-xs font-medium text-muted-foreground">
                  {formatBDT(product.price)}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Journal">
            {blogPosts.map((post) => (
              <CommandItem
                key={post.id}
                value={`${post.title} ${post.type}`}
                onSelect={() => {
                  setSearchOpen(false);
                  router.push(`/blog/${post.slug}`);
                }}
                className="flex items-center justify-between"
              >
                <span className="line-clamp-1">{post.title}</span>
                <span className="text-xs text-muted-foreground">{post.type}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      {/* Persistent Cart Drawer */}
      <Sheet open={cartOpen} onOpenChange={setCartOpen}>
        <SheetContent className="flex w-full flex-col bg-background sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="font-heading text-xl">
              Your Bag ({cartCount})
            </SheetTitle>
            <SheetDescription>
              All prices in BDT (৳). Delivery charges calculated at checkout.
            </SheetDescription>
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <div className="flex size-12 items-center justify-center rounded-full bg-card">
                <ShoppingBag className="size-5 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">Your bag is empty</p>
                <p className="text-sm text-muted-foreground">
                  Explore our latest essentials to add pieces here.
                </p>
              </div>
              <Button asChild onClick={() => setCartOpen(false)}>
                <Link href="/shop">Browse Shop</Link>
              </Button>
            </div>
          ) : (
            <>
              <ScrollArea className="flex-1 pr-3">
                <div className="space-y-3 py-2">
                  {items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex items-center gap-3 rounded-xl bg-card p-3"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={64}
                        height={64}
                        className="size-16 rounded-lg bg-background object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/shop/${item.productSlug}`}
                          onClick={() => setCartOpen(false)}
                          className="line-clamp-1 text-sm font-medium hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {item.color} · Size {item.size}
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatBDT(item.unitPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => handleQtyChange(item.variantId, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3" />
                        </Button>
                        <span className="w-6 text-center text-xs font-medium">
                          {item.qty}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          onClick={() => handleQtyChange(item.variantId, 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleRemoveItem(item.variantId)}
                          aria-label="Remove item"
                        >
                          <Trash2 className="size-3.5 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <div className="space-y-3 border-t border-border/70 pt-3">
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-lg bg-card px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Tag className="size-3.5" />
                      {couponCode} applied (-{formatBDT(discountAmount)})
                    </span>
                    <button
                      type="button"
                      onClick={clearCoupon}
                      aria-label="Remove coupon"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. PIKLY10)"
                      className="h-9 bg-white text-xs"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      disabled={isApplyingCoupon}
                      className="h-9 bg-white px-4 text-xs"
                    >
                      Apply
                    </Button>
                  </form>
                )}

                <Separator />

                <SheetFooter className="flex-col gap-2.5 sm:flex-col">
                  <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatBDT(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex w-full items-center justify-between text-xs text-foreground">
                      <span>Discount</span>
                      <span>-{formatBDT(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex w-full items-center justify-between text-sm">
                    <span className="font-medium">Estimated total</span>
                    <span className="font-heading text-base font-semibold">
                      {formatBDT(estimatedTotal)}
                    </span>
                  </div>
                  <div className="grid w-full grid-cols-2 gap-2 pt-1">
                    <Button
                      asChild
                      variant="outline"
                      className="h-10 bg-white text-xs"
                      onClick={() => setCartOpen(false)}
                    >
                      <Link href="/cart">View Bag</Link>
                    </Button>
                    <Button
                      asChild
                      className="h-10 text-xs"
                      onClick={() => setCartOpen(false)}
                    >
                      <Link href="/checkout">Checkout</Link>
                    </Button>
                  </div>
                </SheetFooter>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </StoreShellContext.Provider>
  );
}
