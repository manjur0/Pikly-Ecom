"use server";

import { headers } from "next/headers";
import { setOrderReceiptCookie } from "@/lib/auth/order-receipt";
import { computeServerCartTotals } from "@/lib/data/commerce";
import { sendOrderPlacedEmails } from "@/lib/email/send";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabasePublicEnvOrNull } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  checkoutSchema,
  trackOrderSchema,
  type CheckoutInput,
  type TrackOrderInput,
} from "@/lib/validations/commerce";

export interface PlaceOrderResult {
  error?: string;
  orderNo?: string;
}

export async function placeOrderAction(
  input: CheckoutInput
): Promise<PlaceOrderResult> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`checkout:${ip}`, {
    maxRequests: 10,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return {
      error: `Too many checkout attempts. Try again in ${limit.retryAfterSeconds}s.`,
    };
  }

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Please check your checkout details.",
    };
  }

  if (!getSupabasePublicEnvOrNull() || !process.env.SUPABASE_SECRET_KEY?.trim()) {
    return {
      error:
        "Supabase credentials are not configured in .env.local yet. Configure Supabase and push migrations to place live COD orders.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const admin = createAdminClient();
  const data = parsed.data;

  // Verify authoritative totals before calling RPC (gives clean error messages)
  let computed;
  try {
    computed = await computeServerCartTotals({
      items: data.items,
      couponCode: data.couponCode || null,
      district: data.district,
      shippingZoneId: data.shippingZoneId,
    });
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Could not calculate order total.",
    };
  }

  const contactJson = {
    full_name: data.fullName,
    email: data.email,
    phone: data.phone,
  };

  const addressJson = {
    district: data.district,
    thana: data.thana,
    line: data.streetLine,
    note: data.note || null,
  };

  const rpcItems = data.items.map((item) => ({
    variant_id: item.variantId,
    qty: item.qty,
  }));

  const { data: rpcResult, error: rpcError } = await admin.rpc("place_order_cod", {
    p_user_id: user?.id ?? null,
    p_contact: contactJson,
    p_address: addressJson,
    p_items: rpcItems,
    p_coupon_code: data.couponCode || null,
    p_shipping_zone_id: data.shippingZoneId || null,
  });

  if (rpcError || !rpcResult || rpcResult.length === 0) {
    return {
      error:
        rpcError?.message ||
        "We could not complete your order. Please verify stock and try again.",
    };
  }

  const created = rpcResult[0];
  await setOrderReceiptCookie(created.order_no);

  const addressText = `${data.streetLine}, ${data.thana}, ${data.district}`;
  await sendOrderPlacedEmails({
    orderNo: created.order_no,
    customerEmail: data.email,
    customerName: data.fullName,
    customerPhone: data.phone,
    items: computed.items.map((item) => ({
      name: item.name,
      size: item.size,
      color: item.color,
      qty: item.qty,
      unitPrice: item.unitPrice,
    })),
    subtotal: Number(created.subtotal),
    discount: Number(created.discount),
    shipping: Number(created.shipping),
    total: Number(created.total),
    addressText,
  });

  return { orderNo: created.order_no };
}

export interface TrackedOrderResult {
  error?: string;
  order?: {
    orderNo: string;
    status: string;
    paymentStatus: string;
    subtotal: number;
    discount: number;
    shipping: number;
    total: number;
    createdAt: string;
    district: string;
    thana: string;
    items: { name: string; size: string; color: string; qty: number; unitPrice: number }[];
    events: { status: string; note: string | null; createdAt: string }[];
    shipment: {
      provider: string;
      courierName: string | null;
      trackingCode: string | null;
      status: string;
    } | null;
  };
}

function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.slice(-10);
}

export async function trackOrderAction(
  input: TrackOrderInput
): Promise<TrackedOrderResult> {
  const hdrs = await headers();
  const ip = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`track:${ip}`, {
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return {
      error: `Too many lookup attempts. Try again in ${limit.retryAfterSeconds}s.`,
    };
  }

  const parsed = trackOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Enter a valid order number and phone.",
    };
  }

  if (!getSupabasePublicEnvOrNull() || !process.env.SUPABASE_SECRET_KEY?.trim()) {
    return {
      error: "Live order tracking requires Supabase configuration in .env.local.",
    };
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("*")
    .ilike("order_no", parsed.data.orderNo.trim())
    .maybeSingle();

  if (!order) {
    return { error: "No order found matching that order number and phone." };
  }

  const contact = (order.contact ?? {}) as { phone?: string };
  const address = (order.address ?? {}) as { district?: string; thana?: string };
  if (
    !contact.phone ||
    normalizePhoneDigits(contact.phone) !== normalizePhoneDigits(parsed.data.phone)
  ) {
    return { error: "No order found matching that order number and phone." };
  }

  const [itemsRes, eventsRes, shipmentRes] = await Promise.all([
    admin.from("order_items").select("*").eq("order_id", order.id),
    admin
      .from("order_events")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: true }),
    admin
      .from("shipments")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const rawShipment = (shipmentRes.data?.raw ?? {}) as { courier_name?: string };

  return {
    order: {
      orderNo: order.order_no,
      status: order.status,
      paymentStatus: order.payment_status,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      shipping: Number(order.shipping),
      total: Number(order.total),
      createdAt: order.created_at,
      district: address.district ?? "",
      thana: address.thana ?? "",
      items: (itemsRes.data ?? []).map((item) => ({
        name: item.name,
        size: item.size,
        color: item.color,
        qty: item.qty,
        unitPrice: Number(item.unit_price),
      })),
      events: (eventsRes.data ?? []).map((ev) => ({
        status: ev.status,
        note: ev.note,
        createdAt: ev.created_at,
      })),
      shipment: shipmentRes.data
        ? {
            provider: shipmentRes.data.provider,
            courierName: rawShipment.courier_name ?? shipmentRes.data.provider,
            trackingCode: shipmentRes.data.tracking_code,
            status: shipmentRes.data.status,
          }
        : null,
    },
  };
}
