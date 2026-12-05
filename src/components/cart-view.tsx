"use client";

import Link from "next/link";
import { removeFromCart, setQuantity, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/money";
import { MAX_QUANTITY_PER_ITEM } from "@/lib/rules";

export function CartView() {
  const items = useCart();
  if (items.length === 0) {
    return (
      <p>
        Your cart is empty. <Link href="/products" className="link">Browse medicines</Link>
      </p>
    );
  }
  const total = items.reduce((sum, i) => sum + i.pricePaise * i.quantity, 0);
  return (
    <div className="card space-y-4">
      {items.map((item) => (
        <div key={item.productId} className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-4">
          <div className="mr-auto">
            <p className="font-medium">{item.name}</p>
            <p className="text-sm text-slate-500">
              {formatPrice(item.pricePaise)}
              {item.requiresPrescription && " · Prescription required"}
            </p>
          </div>
          <input
            type="number"
            aria-label={`Quantity of ${item.name}`}
            className="input w-20"
            min={1}
            max={MAX_QUANTITY_PER_ITEM}
            value={item.quantity}
            onChange={(e) => setQuantity(item.productId, Math.trunc(Number(e.target.value)))}
          />
          <button className="btn-secondary" onClick={() => removeFromCart(item.productId)}>
            Remove
          </button>
        </div>
      ))}
      <div className="flex items-center justify-between">
        <p className="text-lg font-bold">Total: {formatPrice(total)}</p>
        <Link href="/checkout" className="btn">
          Checkout
        </Link>
      </div>
    </div>
  );
}
