import Link from "next/link";
import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2">
        <Link href="/admin" className="btn-secondary">Dashboard</Link>
        <Link href="/admin/products" className="btn-secondary">Inventory</Link>
        <Link href="/admin/orders" className="btn-secondary">Orders</Link>
        <Link href="/admin/prescriptions" className="btn-secondary">Prescriptions</Link>
      </nav>
      {children}
    </>
  );
}
