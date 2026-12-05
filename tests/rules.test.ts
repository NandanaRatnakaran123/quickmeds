import { describe, expect, it } from "vitest";
import { detectFileType } from "@/lib/file-type";
import { rupeesToPaise } from "@/lib/money";
import { canTransition, isExpired } from "@/lib/rules";
import { checkoutSchema } from "@/lib/validation";

describe("pharmacy rules", () => {
  it("treats the expiry moment as expired", () => {
    const now = new Date("2026-01-01");
    expect(isExpired(now, now)).toBe(true);
    expect(isExpired(new Date("2026-01-02"), now)).toBe(false);
  });

  it("only allows forward order transitions", () => {
    expect(canTransition("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransition("DELIVERED", "CANCELLED")).toBe(false);
    expect(canTransition("CANCELLED", "PENDING")).toBe(false);
  });

  it("converts rupees to integer paise", () => {
    expect(rupeesToPaise(19.99)).toBe(1999);
  });

  it("detects file type from content", () => {
    expect(detectFileType(Buffer.from("%PDF-1.7"))?.mimeType).toBe("application/pdf");
    expect(detectFileType(Buffer.from("<html>"))).toBeNull();
  });

  it("rejects bad quantities and duplicate lines", () => {
    const base = { fulfilment: "HOME_DELIVERY", phone: "9876543210", address: "12 Example Street, Kochi", pincode: "682001" };
    const line = { productId: "a", quantity: 1 };
    expect(checkoutSchema.safeParse({ ...base, items: [line] }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...base, items: [{ ...line, quantity: -1 }] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, items: [line, line] }).success).toBe(false);
  });
});
