"use client";

import type { Category, Product } from "@prisma/client";
import { startTransition, useActionState } from "react";
import { saveProduct } from "@/actions/admin";
import { FormMessage } from "./form-message";

export function ProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const [state, action, pending] = useActionState(saveProduct.bind(null, product?.id ?? null), {});
  const fields = [
    { name: "name", label: "Name", value: product?.name },
    { name: "genericName", label: "Generic name (optional)", value: product?.genericName ?? "", optional: true },
    { name: "manufacturer", label: "Manufacturer", value: product?.manufacturer },
    { name: "saltComposition", label: "Salt composition with strength (optional)", value: product?.saltComposition ?? "", optional: true },
    { name: "packUnits", label: "Units per pack", type: "number", step: "1", value: product?.packUnits ?? 1 },
    { name: "mrp", label: "MRP (₹)", type: "number", step: "0.01", value: product && (product.mrpPaise ?? product.pricePaise) / 100 },
    { name: "price", label: "Selling price (₹)", type: "number", step: "0.01", value: product && product.pricePaise / 100 },
    { name: "stock", label: "Stock", type: "number", step: "1", value: product?.stock },
    { name: "batchNumber", label: "Batch number", value: product?.batchNumber },
    { name: "expiryDate", label: "Expiry date", type: "date", value: product?.expiryDate.toISOString().slice(0, 10) },
  ];
  // React resets a form after its action; replaying the submitted values keeps typed input on errors.
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
      className="card max-w-xl space-y-4"
    >
      {fields.map(({ name, label, type = "text", step, value, optional }) => (
        <label key={name} className="block">
          <span className="label">{label}</span>
          <input name={name} type={type} step={step} min={type === "number" ? 0 : undefined} defaultValue={value} className="input" required={!optional} />
        </label>
      ))}
      <label className="block">
        <span className="label">Category</span>
        <select name="categoryId" defaultValue={product?.categoryId ?? ""} className="input" required>
          <option value="">Select a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Dosage form</span>
        <select name="dosageForm" defaultValue={product?.dosageForm ?? "TABLET"} className="input">
          {["TABLET", "CAPSULE", "LIQUID", "DEVICE", "FIRST_AID", "OTHER"].map((f) => (
            <option key={f} value={f}>{f.replace("_", " ").toLowerCase()}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Product photo (JPG or PNG, optional)</span>
        <input name="photo" type="file" accept="image/jpeg,image/png" className="input" />
      </label>
      <label className="block">
        <span className="label">Description</span>
        <textarea name="description" rows={3} defaultValue={product?.description} className="input" required />
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="requiresPrescription" defaultChecked={product?.requiresPrescription} />
        Requires prescription
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} />
        Visible in store
      </label>
      <FormMessage state={state} />
      <button className="btn" disabled={pending}>{pending ? "Saving..." : "Save product"}</button>
    </form>
  );
}
