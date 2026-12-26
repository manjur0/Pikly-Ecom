import type {
  BookShipmentPayload,
  BookShipmentResult,
  CourierAdapter,
  TrackingStatusResult,
} from "./types";

export const manualCourierAdapter: CourierAdapter = {
  provider: "manual",

  async bookShipment(payload: BookShipmentPayload): Promise<BookShipmentResult> {
    const consignmentId = `MAN-${payload.orderNo}`;
    return {
      provider: "manual",
      consignmentId,
      trackingCode: payload.trackingCode.trim(),
      status: "shipped",
      deliveryFee: payload.deliveryFee,
      raw: {
        courier_name: payload.courierName.trim(),
        note: payload.note?.trim() || null,
        booked_at: new Date().toISOString(),
      },
    };
  },

  async getTrackingStatus(consignmentId: string): Promise<TrackingStatusResult> {
    return {
      status: "shipped",
      raw: { consignment_id: consignmentId, source: "manual" },
    };
  },
};
