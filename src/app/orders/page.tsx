import type { Metadata } from "next";
import { StatusBadge } from "@/components/status-badge";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { FULFILMENT_LABELS, statusLabel } from "@/lib/rules";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Orders" };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await db.order.findMany({ where: { userId: user.id }, include: { items: true }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Your orders</h1>
      {orders.length === 0 && <p>You have no orders yet.</p>}
      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="card">
            <div className="mb-2 flex justify-between gap-2">
              <p className="font-medium">Order {order.id.slice(-8).toUpperCase()} · {order.createdAt.toLocaleDateString("en-IN")}</p>
              <StatusBadge status={order.status} label={statusLabel(order.status, order.fulfilment)} />
            </div>
            <p className="mb-2 text-sm">
              <span className="font-medium">{FULFILMENT_LABELS[order.fulfilment]}</span>
              {order.address && `: ${order.address}`}
              {order.pincode && ` - ${order.pincode}`}
            </p>
            <ul className="text-sm text-slate-600">
              {order.items.map((i) => <li key={i.id}>{i.quantity} × {i.productName}</li>)}
            </ul>
            <p className="mt-2 font-bold">{formatPrice(order.totalPaise)}</p>
          </article>
        ))}
      </div>
    </>
  );
}
