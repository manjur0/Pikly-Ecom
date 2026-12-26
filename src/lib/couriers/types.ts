import type { ShipmentProvider } from "@/types/database";

export interface BookShipmentPayload {
  orderId: string;
  orderNo: string;
  courierName: string;
  trackingCode: string;
  codAmount: number;
  deliveryFee: number;
  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
  recipientCityId?: number;
  recipientZoneId?: number;
  recipientAreaId?: number;
  itemQuantity?: number;
  itemDescription?: string;
  note?: string;
}

export interface BookShipmentResult {
  provider: ShipmentProvider;
  consignmentId: string;
  trackingCode: string;
  status: string;
  deliveryFee?: number;
  raw: Record<string, unknown>;
}

export interface TrackingStatusResult {
  status: string;
  raw: Record<string, unknown>;
}

export interface CourierAdapter {
  provider: ShipmentProvider;
  bookShipment(payload: BookShipmentPayload): Promise<BookShipmentResult>;
  getTrackingStatus(consignmentId: string): Promise<TrackingStatusResult>;
}
