import "server-only";

import type {
  BookShipmentPayload,
  BookShipmentResult,
  CourierAdapter,
  TrackingStatusResult,
} from "./types";

const STEADFAST_BASE_URL = "https://portal.packzy.com/api/v1";

function getSteadfastHeaders(): HeadersInit {
  const apiKey = process.env.STEADFAST_API_KEY?.trim();
  const secretKey = process.env.STEADFAST_SECRET_KEY?.trim();

  if (!apiKey || !secretKey) {
    throw new Error(
      "Steadfast API credentials (STEADFAST_API_KEY, STEADFAST_SECRET_KEY) are not configured in .env.local."
    );
  }

  return {
    "Api-Key": apiKey,
    "Secret-Key": secretKey,
    "Content-Type": "application/json",
  };
}

export const steadfastCourierAdapter: CourierAdapter = {
  provider: "steadfast",

  async bookShipment(payload: BookShipmentPayload): Promise<BookShipmentResult> {
    const headers = getSteadfastHeaders();
    const res = await fetch(`${STEADFAST_BASE_URL}/create_order`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        invoice: payload.orderNo,
        recipient_name: payload.recipientName || "Customer",
        recipient_phone: payload.recipientPhone || "",
        recipient_address: payload.recipientAddress || "",
        cod_amount: Math.round(payload.codAmount),
        note: payload.note || "",
      }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      status?: number;
      message?: string;
      consignment?: {
        consignment_id?: number | string;
        tracking_code?: string;
        status?: string;
      };
    };

    if (!res.ok || !json.consignment?.consignment_id) {
      throw new Error(
        json.message || `Steadfast booking failed (HTTP ${res.status}).`
      );
    }

    return {
      provider: "steadfast",
      consignmentId: String(json.consignment.consignment_id),
      trackingCode: json.consignment.tracking_code || "",
      status: json.consignment.status || "in_review",
      deliveryFee: payload.deliveryFee,
      raw: json as unknown as Record<string, unknown>,
    };
  },

  async getTrackingStatus(consignmentId: string): Promise<TrackingStatusResult> {
    const headers = getSteadfastHeaders();
    const res = await fetch(
      `${STEADFAST_BASE_URL}/status_by_cid/${encodeURIComponent(consignmentId)}`,
      { headers, cache: "no-store" }
    );

    const json = (await res.json().catch(() => ({}))) as {
      delivery_status?: string;
      message?: string;
    };

    if (!res.ok) {
      throw new Error(
        json.message || `Steadfast status check failed (HTTP ${res.status}).`
      );
    }

    return {
      status: json.delivery_status || "unknown",
      raw: json as unknown as Record<string, unknown>,
    };
  },
};
