import { describe, expect, it } from "vitest";
import { discountPercent, savingPercent } from "@/lib/pricing";
import { productSchema } from "@/lib/validation";

describe("pricing", () => {
  it("rounds discounts down and ignores a missing or lower MRP", () => {
    expect(discountPercent(3400, 3000)).toBe(11);
    expect(discountPercent(null, 3000)).toBe(0);
    expect(discountPercent(2000, 3000)).toBe(0);
  });

  it("compares substitutes per unit, not per pack", () => {
    const current = { pricePaise: 3000, packUnits: 15 };
    expect(savingPercent(current, { pricePaise: 2000, packUnits: 5 })).toBe(0);
    expect(savingPercent(current, { pricePaise: 1500, packUnits: 15 })).toBe(50);
  });

  it("rejects a selling price above MRP", () => {
    const product = {
      name: "Test", genericName: "", manufacturer: "Acme", description: "A test item", price: 20, mrp: 10,
      saltComposition: "", dosageForm: "TABLET", packUnits: 10, stock: 1, batchNumber: "B1",
      expiryDate: "2030-01-01", categoryId: "c",
    };
    expect(productSchema.safeParse(product).success).toBe(false);
    expect(productSchema.safeParse({ ...product, mrp: 25 }).success).toBe(true);
  });
});
