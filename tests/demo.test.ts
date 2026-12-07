import { describe, expect, it } from "vitest";
import { sellableWhere, substituteWhere } from "@/lib/catalog";
import { demoDb } from "@/lib/demo/db";
import { demoTables } from "@/lib/demo/data";

const names = (rows: Record<string, unknown>[]) => rows.map((r) => r.name);

describe("preview data", () => {
  it("filters by category and search text", async () => {
    const found = await demoDb.product.findMany({
      where: { ...sellableWhere(), category: { slug: "pain-relief" }, OR: [{ name: { contains: "PARACETAMOL", mode: "insensitive" } }, { saltComposition: { contains: "paracetamol", mode: "insensitive" } }] },
      orderBy: { name: "asc" },
    });
    expect(names(found)).toEqual(["Febrinol 500 (15 tablets)", "Paracetamol 500mg (15 tablets)"]);
  });

  it("finds substitutes with the same salt", async () => {
    const product = demoTables.product.find((p) => p.name.startsWith("Paracetamol"))!;
    expect(names(await demoDb.product.findMany({ where: substituteWhere(product)! }))).toEqual(["Febrinol 500 (15 tablets)"]);
  });

  it("counts, sorts and limits", async () => {
    expect(await demoDb.order.count({ where: { status: "PENDING" } })).toBe(1);
    const low = await demoDb.product.findMany({ where: { isActive: true, stock: { lte: 10 } }, orderBy: { stock: "asc" }, take: 1 });
    expect(low.map((p) => p.stock)).toEqual([6]);
  });

  it("cannot write", () => {
    expect(Object.keys(demoDb.product)).not.toContain("create");
    expect(Object.keys(demoDb.product)).not.toContain("update");
  });
});
