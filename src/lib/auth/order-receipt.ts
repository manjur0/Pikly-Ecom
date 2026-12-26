import crypto from "node:crypto";
import { cookies } from "next/headers";

const RECEIPT_COOKIE = "pikly_order_receipt";

function getSigningSecret(): string {
  return (
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    "pikly-dev-receipt-secret"
  );
}

export function signOrderReceipt(orderNo: string): string {
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(orderNo)
    .digest("hex");
  return `${orderNo}.${sig}`;
}

export function verifyOrderReceipt(
  token: string | undefined,
  orderNo: string
): boolean {
  if (!token) return false;
  const expected = signOrderReceipt(orderNo);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function setOrderReceiptCookie(orderNo: string) {
  const cookieStore = await cookies();
  cookieStore.set(RECEIPT_COOKIE, signOrderReceipt(orderNo), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });
}

export async function hasValidOrderReceiptCookie(
  orderNo: string
): Promise<boolean> {
  const cookieStore = await cookies();
  const value = cookieStore.get(RECEIPT_COOKIE)?.value;
  return verifyOrderReceipt(value, orderNo);
}
