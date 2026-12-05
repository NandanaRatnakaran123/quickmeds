import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions } from "@/components/product-actions";
import { Price } from "@/components/price";
import { ProductImage } from "@/components/product-image";
import { sellableWhere, substituteWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { savingPercent } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await db.product.findFirst({ where: { ...sellableWhere(), slug }, include: { category: true } });
  if (!product) notFound();
  const where = substituteWhere(product);
  const substitutes = where ? await db.product.findMany({ where }) : [];
  substitutes.sort((a, b) => a.pricePaise / a.packUnits - b.pricePaise / b.packUnits);
  const { id: productId, name, pricePaise, requiresPrescription } = product;
  return (
    <div className="space-y-8">
      <article className="card grid gap-8 md:grid-cols-2">
        <ProductImage product={product} className="h-80 w-full bg-teal-50" />
        <div className="space-y-3">
          <span className="badge">{product.category.name}</span>
          <h1 className="mb-0">{name}</h1>
          {product.saltComposition && <p className="text-slate-600">Salt: {product.saltComposition}</p>}
          <p className="text-sm text-slate-500">By {product.manufacturer}</p>
          <p>{product.description}</p>
          <p className="text-sm text-slate-500">
            Batch {product.batchNumber} · Expires {product.expiryDate.toLocaleDateString("en-IN")}
          </p>
          {requiresPrescription && <p className="text-sm text-amber-800">A valid prescription is required.</p>}
          <Price pricePaise={pricePaise} mrpPaise={product.mrpPaise} large />
          <ProductActions key={productId} item={{ productId, name, pricePaise, requiresPrescription }} inStock={product.stock > 0} />
        </div>
      </article>
      {substitutes.length > 0 && (
        <section>
          <h2 className="section-title">Substitutes with the same salt</h2>
          <div className="space-y-3">
            {substitutes.map((s) => {
              const saving = savingPercent(product, s);
              return (
                <div key={s.id} className="card flex flex-wrap items-center gap-4">
                  <ProductImage product={s} className="h-16 w-16 bg-teal-50" />
                  <div className="mr-auto">
                    <Link href={`/products/${s.slug}`} className="font-semibold hover:underline">{s.name}</Link>
                    <p className="text-sm text-slate-500">
                      {s.manufacturer} · {formatPrice(Math.round(s.pricePaise / s.packUnits))} per unit
                    </p>
                  </div>
                  {saving > 0 && <span className="badge bg-orange-100 text-orange-700">Save {saving}% per unit</span>}
                  <Price pricePaise={s.pricePaise} mrpPaise={s.mrpPaise} />
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-500">Ask your doctor or pharmacist before switching medicines.</p>
        </section>
      )}
    </div>
  );
}
