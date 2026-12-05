"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { checkout } from "@/actions/orders";
import { clearCart, useCart, type CartItem } from "@/lib/cart-store";
import { formatPrice } from "@/lib/money";
import { FULFILMENT_LABELS } from "@/lib/rules";

const OPTIONS = [
  { value: "HOME_DELIVERY", hint: "Delivered to your address, free" },
  { value: "STORE_PICKUP", hint: "Collect it yourself from the store" },
] as const;

type Props = {
  prescriptions: { id: string; label: string }[];
  /** Set when buying a single item directly, without going through the cart. */
  buyNow?: { item: Omit<CartItem, "quantity">; maxQuantity: number };
};

export function CheckoutForm({ prescriptions, buyNow }: Props) {
  const cart = useCart();
  const [quantity, setQuantity] = useState(1);
  const items = buyNow ? [{ ...buyNow.item, quantity }] : cart;
  const router = useRouter();
  const [error, setError] = useState("");
  const [fulfilment, setFulfilment] = useState<keyof typeof FULFILMENT_LABELS>("HOME_DELIVERY");
  const [pending, startTransition] = useTransition();
  if (items.length === 0) return <p>Your cart is empty.</p>;

  const needsPrescription = items.some((i) => i.requiresPrescription);
  const total = items.reduce((sum, i) => sum + i.pricePaise * i.quantity, 0);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(async () => {
      const result = await checkout({
        fulfilment,
        phone: form.get("phone"),
        address: form.get("address") ?? undefined,
        pincode: form.get("pincode") ?? undefined,
        prescriptionId: form.get("prescriptionId") || undefined,
        items: items.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      if ("error" in result) return setError(result.error);
      router.push("/orders");
      if (!buyNow) clearCart();
    });
  }

  return (
    <form onSubmit={submit} className="card max-w-lg space-y-4">
      <section aria-label="Order summary" className="space-y-2">
        <h2 className="font-semibold">Order summary</h2>
        <ul className="divide-y divide-slate-200 text-sm">
          {items.map((item) => (
            <li key={item.productId} className="flex flex-wrap items-center gap-3 py-2">
              <span className="mr-auto">{item.name}</span>
              {buyNow ? (
                <label className="flex items-center gap-2">
                  Qty
                  <select className="input w-20" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
                    {Array.from({ length: buyNow.maxQuantity }, (_, i) => (
                      <option key={i} value={i + 1}>{i + 1}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <span>Qty {item.quantity}</span>
              )}
              <span className="font-medium">{formatPrice(item.pricePaise * item.quantity)}</span>
            </li>
          ))}
        </ul>
        {!buyNow && <Link href="/cart" className="link text-sm">Edit cart</Link>}
      </section>
      <fieldset>
        <legend className="label">How would you like to get your order?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {OPTIONS.map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${fulfilment === option.value ? "border-teal-600 bg-teal-50" : "border-slate-300"}`}
            >
              <input
                type="radio"
                name="fulfilment"
                value={option.value}
                checked={fulfilment === option.value}
                onChange={() => setFulfilment(option.value)}
              />
              <span>
                <span className="block text-sm font-medium">{FULFILMENT_LABELS[option.value]}</span>
                <span className="block text-xs text-slate-500">{option.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="label">Phone</span>
        <input name="phone" type="tel" className="input" autoComplete="tel" required />
      </label>
      {fulfilment === "HOME_DELIVERY" ? (
        <>
          <label className="block">
            <span className="label">Delivery address</span>
            <textarea name="address" rows={3} className="input" autoComplete="street-address" minLength={10} required />
          </label>
          <label className="block">
            <span className="label">PIN code</span>
            <input name="pincode" inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" maxLength={6} className="input max-w-40" required />
          </label>
        </>
      ) : (
        <p className="rounded-lg bg-slate-100 p-3 text-sm">Collect your order from the store once it shows as ready for pickup.</p>
      )}
      {needsPrescription && (
        <div>
          <label className="block">
            <span className="label">Prescription</span>
            <select name="prescriptionId" className="input" required>
              <option value="">Select a prescription</option>
              {prescriptions.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </label>
          <Link href="/prescriptions" className="link text-sm">Upload a new prescription</Link>
        </div>
      )}
      <div className="rounded-lg border border-slate-300 p-3">
        <h2 className="text-sm font-semibold">Payment</h2>
        <p className="text-sm">{fulfilment === "HOME_DELIVERY" ? "Cash on delivery. Delivery is free." : "Pay in cash when you collect your order."}</p>
      </div>
      <p className="font-bold">Total: {formatPrice(total)}</p>
      <p className="text-xs text-slate-500">The final amount is calculated from current prices when you order.</p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className="btn w-full" disabled={pending}>{pending ? "Placing order..." : "Place order"}</button>
    </form>
  );
}
