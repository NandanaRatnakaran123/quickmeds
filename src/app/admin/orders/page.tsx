import type { Metadata } from "next";
import { OrderActions } from "@/components/order-actions";
import { StatusBadge } from "@/components/status-badge";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/money";
import { FULFILMENT_LABELS, nextStatuses, statusLabel } from "@/lib/rules";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Manage orders" };

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = await db.order.findMany({
    include: { items: true, user: { select: { name: true, email: true } }, prescription: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <h1>Orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}
      <div className="space-y-4">
        {orders.map((order) => (
          <article key={order.id} className="card space-y-2">
            <div className="flex justify-between gap-2">
              <p className="font-medium">{order.id.slice(-8).toUpperCase()} · {order.user.name} ({order.user.email})</p>
              <StatusBadge status={order.status} label={statusLabel(order.status, order.fulfilment)} />
            </div>
            <p className="text-sm text-slate-600">
              <span className="badge mr-2">{FULFILMENT_LABELS[order.fulfilment]}</span>
              {order.phone}
              {order.address && ` · ${order.address}`}
              {order.pincode && ` - ${order.pincode}`}
            </p>
            <ul className="text-sm">
              {order.items.map((i) => <li key={i.id}>{i.quantity} × {i.productName}</li>)}
            </ul>
            <p className="font-bold">{formatPrice(order.totalPaise)}</p>
            {order.prescription && (
              <p className="text-sm">
                <a href={`/api/prescriptions/${order.prescription.id}/file`} target="_blank" className="link">View prescription</a>{" "}
                <StatusBadge status={order.prescription.status} />
              </p>
            )}
            <OrderActions orderId={order.id} fulfilment={order.fulfilment} statuses={nextStatuses(order.status)} />
          </article>
        ))}
      </div>
    </>
  );
}
