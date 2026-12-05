import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Inventory" };

export default async function InventoryPage() {
  await requireAdmin();
  const products = await db.product.findMany({ include: { category: true }, orderBy: { name: "asc" } });
  return (
    <>
      <div className="flex items-start justify-between">
        <h1>Inventory</h1>
        <Link href="/admin/products/new" className="btn">Add product</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>{["Name", "Category", "Price", "Stock", "Batch", "Expiry", "Status"].map((h) => <th key={h} className="p-2">{h}</th>)}</tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-slate-100">
                <td className="p-2"><Link href={`/admin/products/${p.id}`} className="link">{p.name}</Link></td>
                <td className="p-2">{p.category.name}</td>
                <td className="p-2">{formatPrice(p.pricePaise)}</td>
                <td className="p-2">{p.stock}</td>
                <td className="p-2">{p.batchNumber}</td>
                <td className="p-2">{p.expiryDate.toLocaleDateString("en-IN")}</td>
                <td className="p-2">{p.isActive ? "Visible" : "Hidden"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
