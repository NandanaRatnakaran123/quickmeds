"use client";

import { useRouter } from "next/navigation";
import { addToCart, type CartItem } from "@/lib/cart-store";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/rules";
import { showToast } from "./toast";

export function ProductActions({ item, inStock }: { item: Omit<CartItem, "quantity">; inStock: boolean }) {
  const router = useRouter();
  if (!inStock) return <button className="btn" disabled>Out of stock</button>;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className="btn-secondary flex-1 whitespace-nowrap"
        onClick={() =>
          showToast(addToCart(item) ? `${item.name} added to cart` : `You can order up to ${MAX_QUANTITY_PER_ITEM} of ${item.name}`)
        }
      >
        Add to cart
      </button>
      {/* Goes straight to checkout with this item only; the cart is left as it is. */}
      <button type="button" className="btn-accent flex-1 whitespace-nowrap" onClick={() => router.push(`/checkout?buy=${item.productId}`)}>
        Buy now
      </button>
    </div>
  );
}
