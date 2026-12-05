import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout-form";
import { sellableWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { MAX_QUANTITY_PER_ITEM, prescriptionCutoff } from "@/lib/rules";
import { requireUser } from "@/lib/session";
import { returnPathSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ buy?: string | string[] }> }) {
  const { buy } = await searchParams;
  const buyId = typeof buy === "string" ? buy : undefined;
  const user = await requireUser(returnPathSchema.safeParse(buyId ? `/checkout?buy=${buyId}` : "/checkout").data);
  const product = buyId
    ? await db.product.findFirst({ where: { ...sellableWhere(), id: buyId, stock: { gt: 0 } } })
    : null;
  if (buyId && !product) {
    return (
      <>
        <h1>Checkout</h1>
        <p>This item is no longer available. <Link href="/products" className="link">Browse products</Link></p>
      </>
    );
  }
  const prescriptions = await db.prescription.findMany({
    where: { userId: user.id, status: { not: "REJECTED" }, usedAt: null, createdAt: { gt: prescriptionCutoff() } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <h1>Checkout and payment</h1>
      <CheckoutForm
        key={product?.id ?? "cart"}
        buyNow={
          product
            ? {
                item: { productId: product.id, name: product.name, pricePaise: product.pricePaise, requiresPrescription: product.requiresPrescription },
                maxQuantity: Math.min(product.stock, MAX_QUANTITY_PER_ITEM),
              }
            : undefined
        }
        prescriptions={prescriptions.map((p) => ({
          id: p.id,
          label: `Uploaded ${p.createdAt.toLocaleString("en-IN")} (${p.status.toLowerCase()})`,
        }))}
      />
    </>
  );
}
