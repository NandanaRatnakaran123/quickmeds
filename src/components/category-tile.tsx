import Image from "next/image";
import Link from "next/link";

const ILLUSTRATED = new Set(["pain-relief", "antibiotics", "diabetes-care", "vitamins-and-supplements", "first-aid"]);

export function CategoryTile({ name, slug }: { name: string; slug: string }) {
  return (
    <Link
      href={`/products?category=${slug}`}
      className="card category-tile group flex h-full flex-col items-center gap-3 text-center"
    >
      <span className="category-float relative flex">
        <span aria-hidden="true" className="category-ring absolute inset-0 rounded-full border-2 border-teal-500 opacity-0" />
        <Image src={`/images/categories/${ILLUSTRATED.has(slug) ? slug : "default"}.svg`} alt="" width={72} height={72} className="category-icon" />
      </span>
      <span className="text-sm font-medium group-hover:text-teal-700">{name}</span>
    </Link>
  );
}
