"use server";

import { computeServerCartTotals } from "@/lib/data/commerce";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  cartItemInputSchema,
  couponCodeSchema,
  type CartItemInput,
} from "@/lib/validations/commerce";

export interface CouponActionResult {
  error?: string;
  code?: string;
  discount?: number;
  subtotal?: number;
}

export async function applyCouponAction(input: {
  code: string;
  items: CartItemInput[];
}): Promise<CouponActionResult> {
  const parsedCode = couponCodeSchema.safeParse({ code: input.code });
  if (!parsedCode.success) {
    return { error: parsedCode.error.issues[0]?.message ?? "Invalid coupon code." };
  }

  if (!input.items.length) {
    return { error: "Add at least one item before applying a coupon." };
  }

  try {
    const result = await computeServerCartTotals({
      items: input.items,
      couponCode: parsedCode.data.code,
    });

    return {
      code: result.couponApplied ?? parsedCode.data.code.toUpperCase(),
      discount: result.discount,
      subtotal: result.subtotal,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not apply coupon.",
    };
  }
}

async function getOrCreateUserCartId() {
  if (!getSupabasePublicEnvOrNull()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existingCart } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingCart) return { supabase, cartId: existingCart.id };

  const { data: createdCart } = await supabase
    .from("carts")
    .insert({ user_id: user.id })
    .select("id")
    .single();

  return createdCart ? { supabase, cartId: createdCart.id } : null;
}

export async function syncCartItemAction(input: CartItemInput) {
  const parsed = cartItemInputSchema.safeParse(input);
  if (!parsed.success) return { synced: false };

  const ctx = await getOrCreateUserCartId();
  if (!ctx) return { synced: false };

  await ctx.supabase.from("cart_items").upsert(
    {
      cart_id: ctx.cartId,
      variant_id: parsed.data.variantId,
      qty: parsed.data.qty,
    },
    { onConflict: "cart_id,variant_id" }
  );

  return { synced: true };
}

export async function removeCartItemAction(variantId: string) {
  const ctx = await getOrCreateUserCartId();
  if (!ctx) return { synced: false };

  await ctx.supabase
    .from("cart_items")
    .delete()
    .eq("cart_id", ctx.cartId)
    .eq("variant_id", variantId);

  return { synced: true };
}

export async function mergeGuestCartAction(items: CartItemInput[]) {
  if (!items.length) return { merged: false };
  const ctx = await getOrCreateUserCartId();
  if (!ctx) return { merged: false };

  const { data: serverItems } = await ctx.supabase
    .from("cart_items")
    .select("variant_id, qty")
    .eq("cart_id", ctx.cartId);

  const mergedQty = new Map<string, number>();
  (serverItems ?? []).forEach((row) => mergedQty.set(row.variant_id, row.qty));
  items.forEach((item) => {
    const parsed = cartItemInputSchema.safeParse(item);
    if (!parsed.success) return;
    const current = mergedQty.get(parsed.data.variantId) ?? 0;
    mergedQty.set(parsed.data.variantId, Math.min(20, current + parsed.data.qty));
  });

  const rows = Array.from(mergedQty.entries()).map(([variant_id, qty]) => ({
    cart_id: ctx.cartId,
    variant_id,
    qty,
  }));

  if (rows.length > 0) {
    await ctx.supabase
      .from("cart_items")
      .upsert(rows, { onConflict: "cart_id,variant_id" });
  }

  return { merged: true };
}
