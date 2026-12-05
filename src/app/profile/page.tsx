import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { statusLabel } from "@/lib/rules";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const user = await requireUser();
  const where = { userId: user.id };
  const [account, orders, orderCount, prescriptions, prescriptionCount] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id: user.id }, select: { createdAt: true } }),
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 5 }),
    db.order.count({ where }),
    db.prescription.findMany({ where, orderBy: { createdAt: "desc" }, take: 5 }),
    db.prescription.count({ where }),
  ]);
  return (
    <>
      <h1>My profile</h1>
      <section className="card mb-6 flex flex-wrap items-center gap-4">
        <span aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-700 text-2xl font-bold uppercase text-white">
          {user.name.charAt(0)}
        </span>
        <div className="mr-auto">
          <p className="text-lg font-semibold">{user.name}</p>
          <p className="text-sm text-slate-600">{user.email}</p>
          <p className="text-sm text-slate-500">
            {user.role === "ADMIN" ? "Administrator" : "Customer"} · Member since {account.createdAt.toLocaleDateString("en-IN")}
          </p>
        </div>
        <Link href="/profile/password" className="btn-secondary">Change password</Link>
      </section>
      <div className="grid items-start gap-6 md:grid-cols-2">
        <section className="card">
          <h2 className="mb-3 font-semibold">Order history ({orderCount})</h2>
          {orders.length === 0 && <p className="text-sm text-slate-500">No orders yet.</p>}
          <ul className="divide-y divide-slate-100 text-sm">
            {orders.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="mr-auto">{o.id.slice(-8).toUpperCase()} · {o.createdAt.toLocaleDateString("en-IN")}</span>
                <span className="font-medium">{formatPrice(o.totalPaise)}</span>
                <StatusBadge status={o.status} label={statusLabel(o.status, o.fulfilment)} />
              </li>
            ))}
          </ul>
          <Link href="/orders" className="link mt-3 inline-block text-sm">View all orders</Link>
        </section>
        <section className="card">
          <h2 className="mb-3 font-semibold">Prescription history ({prescriptionCount})</h2>
          {prescriptions.length === 0 && <p className="text-sm text-slate-500">No prescriptions yet.</p>}
          <ul className="divide-y divide-slate-100 text-sm">
            {prescriptions.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-2">
                <a href={`/api/prescriptions/${p.id}/file`} target="_blank" className="link mr-auto">
                  Uploaded {p.createdAt.toLocaleDateString("en-IN")}
                </a>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
          <Link href="/prescriptions" className="link mt-3 inline-block text-sm">Upload or review files</Link>
        </section>
      </div>
    </>
  );
}
