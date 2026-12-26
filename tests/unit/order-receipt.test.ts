import { describe, expect, it } from "vitest";
import {
  signOrderReceipt,
  verifyOrderReceipt,
} from "@/lib/auth/order-receipt";

describe("order receipt HMAC token", () => {
  it("verifies valid signed order receipt tokens and rejects tampered ones", () => {
    const orderNo = "PKL-20261226-ABCD";
    const token = signOrderReceipt(orderNo);

    expect(verifyOrderReceipt(token, orderNo)).toBe(true);
    expect(verifyOrderReceipt(token, "PKL-20261226-WXYZ")).toBe(false);
    expect(verifyOrderReceipt(`${orderNo}.tampered`, orderNo)).toBe(false);
    expect(verifyOrderReceipt(undefined, orderNo)).toBe(false);
  });
});
