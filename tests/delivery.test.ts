import { describe, expect, it } from "vitest";
import { statusLabel } from "@/lib/rules";
import { checkoutSchema } from "@/lib/validation";

describe("delivery and pickup", () => {
  const base = { phone: "9876543210", items: [{ productId: "a", quantity: 1 }] };
  const home = { ...base, fulfilment: "HOME_DELIVERY", address: "12 Example Street, Kochi", pincode: "682001" };

  it("requires an address and PIN code for home delivery", () => {
    expect(checkoutSchema.safeParse(home).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...home, address: undefined }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...home, pincode: "12" }).success).toBe(false);
  });

  it("needs no address for pickup and drops one if sent", () => {
    const result = checkoutSchema.parse({ ...home, fulfilment: "STORE_PICKUP" });
    expect("address" in result).toBe(false);
  });

  it("names pickup stages for the counter", () => {
    expect(statusLabel("SHIPPED", "STORE_PICKUP")).toBe("READY FOR PICKUP");
    expect(statusLabel("SHIPPED", "HOME_DELIVERY")).toBe("SHIPPED");
  });
});
