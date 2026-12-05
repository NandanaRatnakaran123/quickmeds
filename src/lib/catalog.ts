import type { DosageForm, Prisma } from "@prisma/client";

/** Products a customer may see and buy: active and not expired. */
export const sellableWhere = (): Prisma.ProductWhereInput => ({
  isActive: true,
  expiryDate: { gt: new Date() },
});

/** Same salts, strengths and dosage form. Returns null when the product has no recorded composition. */
export function substituteWhere(product: {
  id: string;
  saltComposition: string | null;
  dosageForm: DosageForm;
}): Prisma.ProductWhereInput | null {
  if (!product.saltComposition) return null;
  return {
    ...sellableWhere(),
    id: { not: product.id },
    stock: { gt: 0 },
    dosageForm: product.dosageForm,
    saltComposition: { equals: product.saltComposition, mode: "insensitive" },
  };
}
