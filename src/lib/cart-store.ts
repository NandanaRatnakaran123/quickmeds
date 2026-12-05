"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY_PER_ITEM } from "./rules";

export type CartItem = {
  productId: string;
  name: string;
  pricePaise: number;
  requiresPrescription: boolean;
  quantity: number;
};

const KEY = "quickmeds-cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY;

function read(): CartItem[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedItems = raw ? JSON.parse(raw) : EMPTY;
    } catch {
      cachedItems = EMPTY;
    }
  }
  return cachedItems;
}

function write(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const clamp = (quantity: number) => Math.min(Math.max(quantity, 1), MAX_QUANTITY_PER_ITEM);

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);

/** Returns false when the cart already holds the most allowed of this item. */
export function addToCart(item: Omit<CartItem, "quantity">) {
  const items = read();
  const existing = items.find((i) => i.productId === item.productId);
  write(
    existing
      ? items.map((i) => (i === existing ? { ...item, quantity: clamp(i.quantity + 1) } : i))
      : [...items, { ...item, quantity: 1 }],
  );
  return !existing || existing.quantity < MAX_QUANTITY_PER_ITEM;
}

export const setQuantity = (productId: string, quantity: number) =>
  write(read().map((i) => (i.productId === productId ? { ...i, quantity: clamp(quantity) } : i)));

export const removeFromCart = (productId: string) => write(read().filter((i) => i.productId !== productId));

export const clearCart = () => write([]);
