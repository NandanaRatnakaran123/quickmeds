"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-store";

export function CartLink() {
  const count = useCart().reduce((sum, item) => sum + item.quantity, 0);
  return (
    <Link href="/cart" className="flex items-center gap-2 rounded-full px-3 py-2 font-medium text-white hover:bg-white/10">
      Cart
      <span className="min-w-6 rounded-full bg-white px-1.5 text-center text-xs leading-6 font-bold text-teal-800">{count}</span>
    </Link>
  );
}
