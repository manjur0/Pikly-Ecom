import "server-only";

import type {
  BookShipmentPayload,
  BookShipmentResult,
  CourierAdapter,
  TrackingStatusResult,
} from "./types";

const PATHAO_BASE_URL =
  process.env.PATHAO_BASE_URL?.trim() || "https://api-hermes.pathao.com";

function getPathaoConfig() {
  const clientId = process.env.PATHAO_CLIENT_ID?.trim();
  const clientSecret = process.env.PATHAO_CLIENT_SECRET?.trim();
  const username = process.env.PATHAO_USERNAME?.trim();
  const password = process.env.PATHAO_PASSWORD?.trim();
  const storeId = process.env.PATHAO_STORE_ID?.trim();

  if (!clientId || !clientSecret || !username || !password || !storeId) {
    throw new Error(
      "Pathao API credentials (PATHAO_CLIENT_ID, PATHAO_CLIENT_SECRET, PATHAO_USERNAME, PATHAO_PASSWORD, PATHAO_STORE_ID) are not configured in .env.local."
    );
  }

  return { clientId, clientSecret, username, password, storeId: Number(storeId) };
}

async function getPathaoAccessToken(): Promise<string> {
  const cfg = getPathaoConfig();
  const res = await fetch(`${PATHAO_BASE_URL}/aladdin/api/v1/issue-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      client_id: cfg.clientId,
      client_secret: cfg.clientSecret,
      grant_type: "password",
      username: cfg.username,
      password: cfg.password,
    }),
    cache: "no-store",
  });

  const json = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    message?: string;
  };

  if (!res.ok || !json.access_token) {
    throw new Error(json.message || "Pathao authentication failed.");
  }

  return json.access_token;
}

export async function fetchPathaoCities(): Promise<
  { city_id: number; city_name: string }[]
> {
  const token = await getPathaoAccessToken();
  const res = await fetch(`${PATHAO_BASE_URL}/aladdin/api/v1/city-list`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as {
    data?: { data?: { city_id: number; city_name: string }[] };
  };
  return json.data?.data ?? [];
}

export async function fetchPathaoZones(
  cityId: number
): Promise<{ zone_id: number; zone_name: string }[]> {
  const token = await getPathaoAccessToken();
  const res = await fetch(
    `${PATHAO_BASE_URL}/aladdin/api/v1/cities/${cityId}/zone-list`,
    {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as {
    data?: { data?: { zone_id: number; zone_name: string }[] };
  };
  return json.data?.data ?? [];
}

export async function fetchPathaoAreas(
  zoneId: number
): Promise<{ area_id: number; area_name: string }[]> {
  const token = await getPathaoAccessToken();
  const res = await fetch(
    `${PATHAO_BASE_URL}/aladdin/api/v1/zones/${zoneId}/area-list`,
    {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as {
    data?: { data?: { area_id: number; area_name: string }[] };
  };
  return json.data?.data ?? [];
}

export const pathaoCourierAdapter: CourierAdapter = {
  provider: "pathao",

  async bookShipment(payload: BookShipmentPayload): Promise<BookShipmentResult> {
    const cfg = getPathaoConfig();
    const token = await getPathaoAccessToken();

    if (!payload.recipientCityId || !payload.recipientZoneId) {
      throw new Error("Pathao requires selecting a recipient city and zone.");
    }

    const res = await fetch(`${PATHAO_BASE_URL}/aladdin/api/v1/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        store_id: cfg.storeId,
        merchant_order_id: payload.orderNo,
        recipient_name: payload.recipientName || "Customer",
        recipient_phone: payload.recipientPhone || "",
        recipient_address: payload.recipientAddress || "",
        recipient_city: payload.recipientCityId,
        recipient_zone: payload.recipientZoneId,
        ...(payload.recipientAreaId
          ? { recipient_area: payload.recipientAreaId }
          : {}),
        delivery_type: 48, // Normal delivery
        item_type: 2, // Parcel
        special_instruction: payload.note || "",
        item_quantity: payload.itemQuantity ?? 1,
        item_weight: 0.5,
        amount_to_collect: Math.round(payload.codAmount),
        item_description: payload.itemDescription || "Apparel parcel",
      }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      message?: string;
      data?: {
        consignment_id?: string;
        order_status?: string;
        delivery_fee?: number;
      };
    };

    if (!res.ok || !json.data?.consignment_id) {
      throw new Error(
        json.message || `Pathao parcel booking failed (HTTP ${res.status}).`
      );
    }

    return {
      provider: "pathao",
      consignmentId: json.data.consignment_id,
      trackingCode: json.data.consignment_id,
      status: json.data.order_status || "Pending",
      deliveryFee: json.data.delivery_fee ?? payload.deliveryFee,
      raw: json as unknown as Record<string, unknown>,
    };
  },

  async getTrackingStatus(consignmentId: string): Promise<TrackingStatusResult> {
    const token = await getPathaoAccessToken();
    const res = await fetch(
      `${PATHAO_BASE_URL}/aladdin/api/v1/orders/${encodeURIComponent(
        consignmentId
      )}/info`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const json = (await res.json().catch(() => ({}))) as {
      message?: string;
      data?: { order_status?: string };
    };

    if (!res.ok) {
      throw new Error(
        json.message || `Pathao status check failed (HTTP ${res.status}).`
      );
    }

    return {
      status: json.data?.order_status || "unknown",
      raw: json as unknown as Record<string, unknown>,
    };
  },
};
