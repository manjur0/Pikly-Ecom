import { describe, expect, it } from "vitest";
import { addressSchema } from "@/lib/validations/account";
import { checkoutSchema, couponCodeSchema } from "@/lib/validations/commerce";
import { contactMessageSchema } from "@/lib/validations/storefront";

describe("commerce & account Zod schemas", () => {
  it("accepts valid Bangladesh COD checkout payload", () => {
    const result = checkoutSchema.safeParse({
      fullName: "Farhana Rahman",
      email: "farhana@example.com",
      phone: "01712345678",
      district: "Dhaka",
      thana: "Banani",
      streetLine: "House 14, Road 11, Block F",
      items: [{ variantId: "prod-1-M-Charcoal", qty: 1 }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid phone numbers and empty cart on checkout", () => {
    const result = checkoutSchema.safeParse({
      fullName: "Farhana Rahman",
      email: "farhana@example.com",
      phone: "12345",
      district: "Dhaka",
      thana: "Banani",
      streetLine: "House 14, Road 11",
      items: [],
    });
    expect(result.success).toBe(false);
  });

  it("validates coupon codes and Bangladesh addresses", () => {
    expect(couponCodeSchema.safeParse({ code: "PIKLY10" }).success).toBe(true);
    expect(couponCodeSchema.safeParse({ code: "A" }).success).toBe(false);

    expect(
      addressSchema.safeParse({
        name: "Tanvir Ahmed",
        phone: "+8801812345678",
        district: "Chattogram",
        thana: "Nasirabad",
        line: "Road 4, House 12",
      }).success
    ).toBe(true);
  });

  it("validates contact messages", () => {
    expect(
      contactMessageSchema.safeParse({
        firstName: "Nadia",
        lastName: "Karim",
        email: "nadia@example.com",
        subject: "Sizing inquiry",
        message: "Could you confirm chest measurements for size M?",
      }).success
    ).toBe(true);
  });
});
