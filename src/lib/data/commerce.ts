import "server-only";

import { FALLBACK_PRODUCTS } from "@/lib/data/fallback-catalog";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";

export type ShippingZoneRow = Database["public"]["Tables"]["shipping_zones"]["Row"];

export const FALLBACK_SHIPPING_ZONES: ShippingZoneRow[] = [
  {
    id: "zone-dhaka",
    name: "Inside Dhaka",
    districts: ["Dhaka"],
    fee: 80,
    is_active: true,
    created_at: "2026-12-26T00:00:00.000Z",
    updated_at: "2026-12-26T00:00:00.000Z",
  },
  {
    id: "zone-outside",
    name: "Outside Dhaka",
    districts: [
      "Gazipur",
      "Narayanganj",
      "Chattogram",
      "Sylhet",
      "Rajshahi",
      "Khulna",
      "Barishal",
      "Rangpur",
      "Mymensingh",
      "Cumilla",
      "Bogura",
      "Cox's Bazar",
    ],
    fee: 150,
    is_active: true,
    created_at: "2026-12-26T00:00:00.000Z",
    updated_at: "2026-12-26T00:00:00.000Z",
  },
];

export async function getActiveShippingZones(): Promise<ShippingZoneRow[]> {
  const supabase = createPublicClient();
  if (!supabase) return FALLBACK_SHIPPING_ZONES;

  const { data, error } = await supabase
    .from("shipping_zones")
    .select("*")
    .eq("is_active", true)
    .order("fee", { ascending: true });

  if (error || !data || data.length === 0) {
    return FALLBACK_SHIPPING_ZONES;
  }

  return data.map((z) => ({ ...z, fee: Number(z.fee) }));
}

export async function computeServerCartTotals(params: {
  items: { variantId: string; qty: number }[];
  couponCode?: string | null;
  district?: string;
  shippingZoneId?: string;
}) {
  const zones = await getActiveShippingZones();
  const hasSupabase =
    Boolean(getSupabasePublicEnvOrNull()) &&
    Boolean(process.env.SUPABASE_SECRET_KEY?.trim());

  let subtotal = 0;
  const resolvedItems: {
    variantId: string;
    name: string;
    size: string;
    color: string;
    unitPrice: number;
    qty: number;
    stock: number;
  }[] = [];

  if (hasSupabase) {
    const admin = createAdminClient();
    const variantIds = params.items.map((i) => i.variantId);
    const { data: variants } = await admin
      .from("product_variants")
      .select("id, size, color, price_override, stock, product_id")
      .in("id", variantIds);

    if (variants && variants.length > 0) {
      const productIds = Array.from(new Set(variants.map((v) => v.product_id)));
      const { data: products } = await admin
        .from("products")
        .select("id, name, price, status")
        .in("id", productIds);

      const productMap = new Map((products ?? []).map((p) => [p.id, p]));
      const variantMap = new Map(variants.map((v) => [v.id, v]));

      for (const reqItem of params.items) {
        const variant = variantMap.get(reqItem.variantId);
        const product = variant ? productMap.get(variant.product_id) : undefined;
        if (!variant || !product || product.status !== "published") {
          throw new Error("One or more selected items are unavailable.");
        }
        const unitPrice = Number(variant.price_override ?? product.price);
        subtotal += unitPrice * reqItem.qty;
        resolvedItems.push({
          variantId: variant.id,
          name: product.name,
          size: variant.size,
          color: variant.color,
          unitPrice,
          qty: reqItem.qty,
          stock: variant.stock,
        });
      }
    }
  }

  // Fallback resolution against seeded catalog when DB isn't pushed yet
  if (resolvedItems.length === 0) {
    const variantLookup = new Map<
      string,
      { name: string; size: string; color: string; unitPrice: number; stock: number }
    >();
    FALLBACK_PRODUCTS.forEach((product) => {
      product.variants.forEach((variant) => {
        variantLookup.set(variant.id, {
          name: product.name,
          size: variant.size,
          color: variant.color,
          unitPrice: variant.price_override ?? product.price,
          stock: variant.stock,
        });
      });
    });

    for (const reqItem of params.items) {
      const found = variantLookup.get(reqItem.variantId);
      if (!found) {
        throw new Error("Selected item could not be found.");
      }
      subtotal += found.unitPrice * reqItem.qty;
      resolvedItems.push({
        variantId: reqItem.variantId,
        ...found,
        qty: reqItem.qty,
      });
    }
  }

  // Coupon discount
  let discount = 0;
  let couponApplied: string | null = null;
  const normalizedCode = params.couponCode?.trim().toUpperCase();

  if (normalizedCode) {
    if (hasSupabase) {
      const admin = createAdminClient();
      const { data: coupon } = await admin
        .from("coupons")
        .select("*")
        .ilike("code", normalizedCode)
        .eq("is_active", true)
        .maybeSingle();

      if (!coupon) {
        throw new Error("Invalid or inactive coupon code.");
      }
      const now = Date.now();
      if (coupon.starts_at && now < new Date(coupon.starts_at).getTime()) {
        throw new Error("This coupon is not active yet.");
      }
      if (coupon.ends_at && now > new Date(coupon.ends_at).getTime()) {
        throw new Error("This coupon has expired.");
      }
      if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
        throw new Error("This coupon has reached its usage limit.");
      }
      if (subtotal < Number(coupon.min_total)) {
        throw new Error(`Minimum order of ৳${coupon.min_total} required for this coupon.`);
      }

      discount =
        coupon.type === "percentage"
          ? Math.round((subtotal * Number(coupon.value)) / 100)
          : Number(coupon.value);
      discount = Math.min(discount, subtotal);
      couponApplied = coupon.code;
    } else if (normalizedCode === "PIKLY10") {
      if (subtotal < 1500) {
        throw new Error("Minimum order of ৳1,500 required for PIKLY10.");
      }
      discount = Math.min(Math.round(subtotal * 0.1), subtotal);
      couponApplied = "PIKLY10";
    } else {
      throw new Error("Invalid coupon code.");
    }
  }

  // Shipping fee
  const matchedZone =
    zones.find((z) => z.id === params.shippingZoneId) ??
    zones.find((z) => params.district && z.districts.includes(params.district)) ??
    zones[zones.length - 1];

  const shipping = matchedZone ? Number(matchedZone.fee) : 150;
  const total = Math.max(subtotal - discount + shipping, 0);

  return {
    items: resolvedItems,
    subtotal,
    discount,
    shipping,
    total,
    couponApplied,
    zone: matchedZone ?? FALLBACK_SHIPPING_ZONES[1],
  };
}
