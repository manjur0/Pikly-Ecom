import { z } from "zod";

export const BD_DISTRICTS = [
  "Dhaka",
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
] as const;

export const cartItemInputSchema = z.object({
  variantId: z.string().min(1, "Variant is required."),
  qty: z.number().int().min(1).max(20),
});

export const couponCodeSchema = z.object({
  code: z.string().trim().min(2, "Enter a coupon code.").max(32),
  subtotal: z.number().min(0).optional(),
});

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(
      /^(?:\+?88)?01[3-9]\d{8}$/,
      "Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX)."
    ),
  district: z.string().trim().min(2, "Please select a district."),
  thana: z
    .string()
    .trim()
    .min(2, "Please enter your area / thana.")
    .max(80),
  streetLine: z
    .string()
    .trim()
    .min(5, "Please enter your house, road, and block details.")
    .max(240),
  note: z.string().trim().max(300).optional().or(z.literal("")),
  shippingZoneId: z.string().optional(),
  couponCode: z.string().trim().max(32).optional().or(z.literal("")),
  items: z.array(cartItemInputSchema).min(1, "Your cart is empty."),
});

export const trackOrderSchema = z.object({
  orderNo: z
    .string()
    .trim()
    .min(6, "Enter your order number (e.g. PKL-20261226-ABCD).")
    .max(40),
  phone: z
    .string()
    .trim()
    .min(8, "Enter the phone number used during checkout.")
    .max(20),
});

export const manualShipmentSchema = z.object({
  orderId: z.string().uuid("Invalid order ID."),
  courierName: z
    .string()
    .trim()
    .min(2, "Courier name is required.")
    .max(60),
  trackingCode: z
    .string()
    .trim()
    .min(3, "Tracking number is required.")
    .max(80),
  deliveryFee: z.number().min(0).max(2000),
  note: z.string().trim().max(240).optional().or(z.literal("")),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().uuid("Invalid order ID."),
  status: z.enum([
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  note: z.string().trim().max(240).optional().or(z.literal("")),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;
export type ManualShipmentInput = z.infer<typeof manualShipmentSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
