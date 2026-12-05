import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { sellableWhere } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Medicines" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string | string[]; category?: string | string[] }> };

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function ProductsPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = first(params.q).trim();
  const category = first(params.category);
  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.findMany({
      where: {
        ...sellableWhere(),
        ...(category && { category: { slug: category } }),
        ...(q && {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { genericName: { contains: q, mode: "insensitive" } },
            { saltComposition: { contains: q, mode: "insensitive" } },
          ],
        }),
      },
      orderBy: { name: "asc" },
    }),
  ]);
  return (
    <>
      <h1>Medicines</h1>
      <form key={`${q}|${category}`} className="mb-6 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search by name or salt" aria-label="Search" className="input max-w-sm" />
        <select name="category" defaultValue={category} aria-label="Category" className="input max-w-60">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
        </select>
        <button className="btn">Search</button>
      </form>
      {products.length === 0 ? (
        <p>No medicines match your search.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
