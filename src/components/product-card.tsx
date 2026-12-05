import type { Product } from "@prisma/client";
import Link from "next/link";
import { ProductActions } from "./product-actions";
import { Price } from "./price";
import { ProductImage } from "./product-image";

export function ProductCard({ product }: { product: Product }) {
  const { id: productId, name, pricePaise, requiresPrescription } = product;
  return (
    <article className="card flex flex-col gap-2 transition hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="flex flex-col gap-2">
        <ProductImage product={product} className="h-36 w-full bg-teal-50" />
        <span className="font-semibold hover:underline">{name}</span>
      </Link>
      <p className="text-sm text-slate-500">{product.saltComposition ?? product.manufacturer}</p>
      {requiresPrescription && <span className="badge self-start bg-amber-100 text-amber-800">Rx required</span>}
      <div className="mt-auto">
        <Price pricePaise={pricePaise} mrpPaise={product.mrpPaise} />
      </div>
      <ProductActions item={{ productId, name, pricePaise, requiresPrescription }} inStock={product.stock > 0} />
    </article>
  );
}
