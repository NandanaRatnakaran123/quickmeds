import type { Metadata } from "next";
import { ReviewForm } from "@/components/review-form";
import { StatusBadge } from "@/components/status-badge";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Review prescriptions" };

export default async function AdminPrescriptionsPage() {
  await requireAdmin();
  const prescriptions = await db.prescription.findMany({
    include: { user: { select: { name: true, email: true } }, orders: { include: { items: true } } },
    // PENDING sorts first because it is declared first in the enum.
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
  });
  return (
    <>
      <h1>Prescriptions</h1>
      {prescriptions.length === 0 && <p>Nothing to review.</p>}
      <div className="space-y-4">
        {prescriptions.map((p) => (
          <article key={p.id} className="card">
            <div className="flex justify-between gap-2">
              <p className="font-medium">{p.user.name} ({p.user.email})</p>
              <StatusBadge status={p.status} />
            </div>
            <a href={`/api/prescriptions/${p.id}/file`} target="_blank" className="link text-sm">
              View file uploaded {p.createdAt.toLocaleString("en-IN")}
            </a>
            {p.orders
              .filter((o) => o.status !== "CANCELLED")
              .map((o) => (
                <p key={o.id} className="text-sm text-slate-600">
                  Ordered: {o.items.map((i) => `${i.quantity} × ${i.productName}`).join(", ")}
                </p>
              ))}
            {p.reviewerNote && <p className="text-sm">Note: {p.reviewerNote}</p>}
            {p.status === "PENDING" && <ReviewForm id={p.id} />}
          </article>
        ))}
      </div>
    </>
  );
}
