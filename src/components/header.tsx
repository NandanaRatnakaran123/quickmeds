import Image from "next/image";
import Link from "next/link";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { CartLink } from "./cart-link";
import { ProfileMenu } from "./profile-menu";

export async function Header() {
  // Reading the session first marks the route dynamic, so the build never queries the database.
  const user = await getCurrentUser();
  const categories = await db.category.findMany({ orderBy: { name: "asc" } }).catch(() => []);
  return (
    <header className="top-0 z-10 md:sticky border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 text-sm">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-teal-700">
          <Image src="/images/categories/default.svg" alt="" width={32} height={32} />
          QuickMeds
        </Link>
        <form action="/products" role="search" className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
          <input name="q" placeholder="Search medicines or salts" aria-label="Search medicines" className="input" />
          <button className="btn">Search</button>
        </form>
        <div className="ml-auto flex flex-wrap items-center gap-4">
          <CartLink />
          {user ? (
            <ProfileMenu name={user.name} email={user.email} isAdmin={user.role === "ADMIN"} />
          ) : (
            <Link href="/login" className="btn-secondary">Log in</Link>
          )}
        </div>
      </div>
      <nav aria-label="Categories" className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl gap-6 overflow-x-auto whitespace-nowrap px-4 py-2 text-sm text-slate-600">
          <Link href="/products" className="hover:text-teal-700">All medicines</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="hover:text-teal-700">{c.name}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
