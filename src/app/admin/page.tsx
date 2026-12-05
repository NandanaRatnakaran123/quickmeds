import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { daysFrom, EXPIRY_WARNING_DAYS, isExpired, LOW_STOCK_THRESHOLD } from "@/lib/rules";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  await requireAdmin();
  const [pendingOrders, pendingPrescriptions, lowStock, expiring] = await Promise.all([
    db.order.count({ where: { status: "PENDING" } }),
    db.prescription.count({ where: { status: "PENDING" } }),
    db.product.findMany({ where: { isActive: true, stock: { lte: LOW_STOCK_THRESHOLD } }, orderBy: { stock: "asc" } }),
    db.product.findMany({
      where: { isActive: true, expiryDate: { lte: daysFrom(new Date(), EXPIRY_WARNING_DAYS) } },
      orderBy: { expiryDate: "asc" },
    }),
  ]);
  const stats = [
    ["Pending orders", pendingOrders],
    ["Prescriptions to review", pendingPrescriptions],
    ["Low stock items", lowStock.length],
    ["Expired or expiring", expiring.length],
  ] as const;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="card">
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-2 font-semibold">Low stock</h2>
          {lowStock.map((p) => (
            <p key={p.id} className="text-sm">
              <Link href={`/admin/products/${p.id}`} className="link">{p.name}</Link>: {p.stock} left
            </p>
          ))}
        </section>
        <section className="card">
          <h2 className="mb-2 font-semibold">Expiry within {EXPIRY_WARNING_DAYS} days</h2>
          {expiring.map((p) => (
            <p key={p.id} className="text-sm">
              <Link href={`/admin/products/${p.id}`} className="link">{p.name}</Link>:{" "}
              {isExpired(p.expiryDate) ? "expired" : "expires"} {p.expiryDate.toLocaleDateString("en-IN")}
            </p>
          ))}
        </section>
      </div>
    </>
  );
}
