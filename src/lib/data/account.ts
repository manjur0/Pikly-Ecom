import "server-only";

import { requireUser } from "@/lib/auth/session";
import { FALLBACK_PRODUCTS } from "@/lib/data/fallback-catalog";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
export type OrderEventRow = Database["public"]["Tables"]["order_events"]["Row"];
export type ShipmentRow = Database["public"]["Tables"]["shipments"]["Row"];
export type AddressRow = Database["public"]["Tables"]["addresses"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
export type ReturnRequestRow =
  Database["public"]["Tables"]["return_requests"]["Row"];

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function getAccountDashboardData() {
  const { user, profile } = await requireUser("/account");
  const supabase = await createClient();

  const [ordersRes, wishlistCountRes, defaultAddressRes] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("wishlists")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const orders = (ordersRes.data ?? []).map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    discount: Number(o.discount),
    shipping: Number(o.shipping),
    total: Number(o.total),
  }));

  const activeOrdersCount = orders.filter((o) =>
    ["pending", "confirmed", "processing", "shipped"].includes(o.status)
  ).length;

  return {
    user,
    profile,
    totalOrdersCount: orders.length,
    activeOrdersCount,
    wishlistCount: wishlistCountRes.count ?? 0,
    recentOrders: orders.slice(0, 5),
    defaultAddress: defaultAddressRes.data ?? null,
  };
}

export async function getCustomerOrders(statusFilter?: string) {
  const { user } = await requireUser("/account/orders");
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (
    statusFilter &&
    statusFilter !== "all" &&
    [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "returned",
    ].includes(statusFilter)
  ) {
    query = query.eq(
      "status",
      statusFilter as Database["public"]["Enums"]["order_status"]
    );
  }

  const { data } = await query;

  return (data ?? []).map((o) => ({
    ...o,
    subtotal: Number(o.subtotal),
    discount: Number(o.discount),
    shipping: Number(o.shipping),
    total: Number(o.total),
  }));
}

export async function getCustomerOrderDetail(orderId: string) {
  const { user } = await requireUser(`/account/orders/${orderId}`);
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) {
    return null;
  }

  const [itemsRes, eventsRes, shipmentRes] = await Promise.all([
    supabase.from("order_items").select("*").eq("order_id", order.id),
    supabase
      .from("order_events")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("shipments")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    order: {
      ...order,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      shipping: Number(order.shipping),
      total: Number(order.total),
    },
    items: (itemsRes.data ?? []).map((i) => ({
      ...i,
      unit_price: Number(i.unit_price),
    })),
    events: eventsRes.data ?? [],
    shipment: shipmentRes.data
      ? {
          ...shipmentRes.data,
          cod_amount: Number(shipmentRes.data.cod_amount),
          delivery_fee: Number(shipmentRes.data.delivery_fee),
        }
      : null,
  };
}

export interface WishlistItemDetail {
  wishlistId: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  comparePrice: number | null;
  image: string;
  defaultVariant: {
    id: string;
    size: string;
    color: string;
    unitPrice: number;
    stock: number;
  } | null;
}

export async function getCustomerWishlist(): Promise<WishlistItemDetail[]> {
  const { user } = await requireUser("/account/wishlist");
  const supabase = await createClient();

  const { data: rows } = await supabase
    .from("wishlists")
    .select("id, product_id, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!rows || rows.length === 0) return [];

  const productIds = rows.map((r) => r.product_id);
  const [productsRes, imagesRes, variantsRes] = await Promise.all([
    supabase.from("products").select("*").in("id", productIds),
    supabase
      .from("product_images")
      .select("*")
      .in("product_id", productIds)
      .order("sort_order", { ascending: true }),
    supabase.from("product_variants").select("*").in("product_id", productIds),
  ]);

  const productMap = new Map((productsRes.data ?? []).map((p) => [p.id, p]));

  return rows
    .map((row) => {
      const product = productMap.get(row.product_id);
      if (!product) return null;

      const fallback = FALLBACK_PRODUCTS.find((p) => p.slug === product.slug);
      const firstImg = (imagesRes.data ?? []).find(
        (img) => img.product_id === product.id
      );
      const rawPath = firstImg?.path;
      const image =
        rawPath && !rawPath.startsWith("/images/placeholders/")
          ? rawPath
          : fallback?.images[0]?.path ?? "/images/products/overshirt.jpg";

      const variants = (variantsRes.data ?? []).filter(
        (v) => v.product_id === product.id
      );
      const inStockVariant = variants.find((v) => v.stock > 0) ?? variants[0];

      return {
        wishlistId: row.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        comparePrice:
          product.compare_price !== null ? Number(product.compare_price) : null,
        image,
        defaultVariant: inStockVariant
          ? {
              id: inStockVariant.id,
              size: inStockVariant.size,
              color: inStockVariant.color,
              unitPrice: Number(
                inStockVariant.price_override ?? product.price
              ),
              stock: inStockVariant.stock,
            }
          : null,
      };
    })
    .filter((item): item is WishlistItemDetail => item !== null);
}

export async function getCustomerAddresses(): Promise<AddressRow[]> {
  const { user } = await requireUser("/account/addresses");
  const supabase = await createClient();

  const { data } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return data ?? [];
}

export interface EligibleReviewItem {
  orderItemId: string;
  orderNo: string;
  productId: string;
  name: string;
  size: string;
  color: string;
  deliveredAt: string;
}

export async function getCustomerReviewsData() {
  const { user } = await requireUser("/account/reviews");
  const supabase = await createClient();

  const [reviewsRes, deliveredOrdersRes] = await Promise.all([
    supabase
      .from("reviews")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, order_no, updated_at")
      .eq("user_id", user.id)
      .eq("status", "delivered")
      .order("created_at", { ascending: false }),
  ]);

  const reviews = reviewsRes.data ?? [];
  const reviewedOrderItemIds = new Set(
    reviews.map((r) => r.order_item_id).filter(Boolean)
  );

  const deliveredOrders = deliveredOrdersRes.data ?? [];
  let eligibleItems: EligibleReviewItem[] = [];

  if (deliveredOrders.length > 0) {
    const orderMap = new Map(deliveredOrders.map((o) => [o.id, o]));
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("*")
      .in(
        "order_id",
        deliveredOrders.map((o) => o.id)
      );

    const variantIds = Array.from(
      new Set(
        (orderItems ?? [])
          .map((oi) => oi.variant_id)
          .filter((id): id is string => Boolean(id))
      )
    );

    const { data: variants } =
      variantIds.length > 0
        ? await supabase
            .from("product_variants")
            .select("id, product_id")
            .in("id", variantIds)
        : { data: [] };

    const variantProductMap = new Map(
      (variants ?? []).map((v) => [v.id, v.product_id])
    );

    eligibleItems = (orderItems ?? [])
      .map((oi) => {
        if (reviewedOrderItemIds.has(oi.id)) return null;
        const productId = oi.variant_id
          ? variantProductMap.get(oi.variant_id)
          : undefined;
        const order = orderMap.get(oi.order_id);
        if (!productId || !order) return null;
        return {
          orderItemId: oi.id,
          orderNo: order.order_no,
          productId,
          name: oi.name,
          size: oi.size,
          color: oi.color,
          deliveredAt: order.updated_at,
        };
      })
      .filter((item): item is EligibleReviewItem => item !== null);
  }

  return {
    userId: user.id,
    reviews,
    eligibleItems,
  };
}

export interface EligibleReturnItem {
  orderItemId: string;
  orderNo: string;
  name: string;
  size: string;
  color: string;
  qty: number;
  unitPrice: number;
  orderDate: string;
}

export async function getCustomerReturnsData() {
  const { user } = await requireUser("/account/returns");
  const supabase = await createClient();

  const [returnsRes, deliveredOrdersRes] = await Promise.all([
    supabase
      .from("return_requests")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("id, order_no, created_at, updated_at")
      .eq("user_id", user.id)
      .eq("status", "delivered")
      .order("created_at", { ascending: false }),
  ]);

  const returnRequests = returnsRes.data ?? [];
  const requestedItemIds = new Set(returnRequests.map((r) => r.order_item_id));
  const nowMs = Date.now();

  const eligibleOrders = (deliveredOrdersRes.data ?? []).filter(
    (o) => nowMs - new Date(o.created_at).getTime() <= THIRTY_DAYS_MS
  );

  let eligibleItems: EligibleReturnItem[] = [];
  if (eligibleOrders.length > 0) {
    const orderMap = new Map(eligibleOrders.map((o) => [o.id, o]));
    const { data: orderItems } = await supabase
      .from("order_items")
      .select("*")
      .in(
        "order_id",
        eligibleOrders.map((o) => o.id)
      );

    eligibleItems = (orderItems ?? [])
      .filter((oi) => !requestedItemIds.has(oi.id))
      .map((oi) => {
        const order = orderMap.get(oi.order_id)!;
        return {
          orderItemId: oi.id,
          orderNo: order.order_no,
          name: oi.name,
          size: oi.size,
          color: oi.color,
          qty: oi.qty,
          unitPrice: Number(oi.unit_price),
          orderDate: order.created_at,
        };
      });
  }

  return {
    userId: user.id,
    returnRequests,
    eligibleItems,
  };
}

export async function getCustomerProfileData() {
  const { user, profile } = await requireUser("/account/profile");
  const supabase = await createClient();

  let newsletterSubscribed = false;
  if (user.email) {
    const { data: sub } = await supabase
      .from("newsletter_subscribers")
      .select("status")
      .eq("email", user.email.toLowerCase())
      .maybeSingle();
    newsletterSubscribed = sub?.status === "active";
  }

  return {
    user,
    profile,
    newsletterSubscribed,
  };
}
