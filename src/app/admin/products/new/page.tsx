import type { Metadata } from "next";
import { ProductForm } from "@/components/product-form";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <h1>Add product</h1>
      <ProductForm categories={categories} />
    </>
  );
}
