import type { DosageForm } from "@prisma/client";
import { ProductArt } from "./product-art";

type Props = { product: { name: string; imageFile: string | null; dosageForm: DosageForm }; className?: string };

export function ProductImage({ product, className = "" }: Props) {
  const { name, imageFile, dosageForm } = product;
  if (!imageFile) return <ProductArt name={name} form={dosageForm} className={`rounded-lg ${className}`} />;
  // Plain img: uploads are already sized.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/api/product-images/${imageFile}`} alt={name} loading="lazy" className={`rounded-lg object-contain ${className}`} />;
}
