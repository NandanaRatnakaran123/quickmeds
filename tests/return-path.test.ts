import { describe, expect, it } from "vitest";
import { returnPathSchema } from "@/lib/validation";

const accepts = (value: unknown) => returnPathSchema.safeParse(value).success;

describe("return path after login", () => {
  it("allows checkout", () => {
    expect(accepts("/checkout")).toBe(true);
    expect(accepts("/checkout?buy=cm12abcXYZ")).toBe(true);
  });

  it("rejects other destinations", () => {
    for (const value of ["https://example.com", "//example.com", "/\\example.com", "/admin", "/checkout?buy=a&next=//example.com", "/checkout\n", null, undefined]) {
      expect(accepts(value)).toBe(false);
    }
  });
});
