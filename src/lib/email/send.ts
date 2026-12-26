import "server-only";

import { Resend } from "resend";
import { AdminNewOrderEmail } from "@/emails/admin-new-order";
import {
  OrderConfirmationEmail,
  type OrderEmailItem,
} from "@/emails/order-confirmation";
import { OrderStatusUpdateEmail } from "@/emails/order-status-update";
import { getSiteUrl } from "@/lib/supabase/env";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new Resend(apiKey);
}

function getFromAddress() {
  return process.env.RESEND_FROM_EMAIL?.trim() || "Pikly <onboarding@resend.dev>";
}

function getAdminEmail() {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "hello@pikly.com.bd";
}

export async function sendOrderPlacedEmails(params: {
  orderNo: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  items: OrderEmailItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  addressText: string;
}) {
  const resend = getResendClient();
  if (!resend) {
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  const siteUrl = getSiteUrl();
  const trackingUrl = `${siteUrl}/track-order?orderNo=${encodeURIComponent(
    params.orderNo
  )}`;
  const adminOrdersUrl = `${siteUrl}/admin/orders`;

  try {
    await Promise.allSettled([
      resend.emails.send({
        from: getFromAddress(),
        to: params.customerEmail,
        subject: `Order confirmed: ${params.orderNo} — Pikly`,
        react: OrderConfirmationEmail({
          customerName: params.customerName,
          orderNo: params.orderNo,
          items: params.items,
          subtotal: params.subtotal,
          discount: params.discount,
          shipping: params.shipping,
          total: params.total,
          addressText: params.addressText,
          trackingUrl,
        }),
      }),
      resend.emails.send({
        from: getFromAddress(),
        to: getAdminEmail(),
        subject: `New COD Order ${params.orderNo}`,
        react: AdminNewOrderEmail({
          orderNo: params.orderNo,
          customerName: params.customerName,
          customerPhone: params.customerPhone,
          total: params.total,
          itemCount: params.items.reduce((sum, i) => sum + i.qty, 0),
          adminOrdersUrl,
        }),
      }),
    ]);

    return { sent: true };
  } catch {
    return { sent: false, reason: "Email delivery failed" };
  }
}

export async function sendOrderStatusEmail(params: {
  orderNo: string;
  customerEmail: string;
  customerName: string;
  status: string;
  courierName?: string;
  trackingCode?: string;
  note?: string;
}) {
  const resend = getResendClient();
  if (!resend || !params.customerEmail) {
    return { sent: false };
  }

  const trackingUrl = `${getSiteUrl()}/track-order?orderNo=${encodeURIComponent(
    params.orderNo
  )}`;

  try {
    await resend.emails.send({
      from: getFromAddress(),
      to: params.customerEmail,
      subject: `Order ${params.orderNo} is ${params.status} — Pikly`,
      react: OrderStatusUpdateEmail({
        customerName: params.customerName,
        orderNo: params.orderNo,
        status: params.status,
        courierName: params.courierName,
        trackingCode: params.trackingCode,
        note: params.note,
        trackingUrl,
      }),
    });
    return { sent: true };
  } catch {
    return { sent: false };
  }
}
