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
    <header className="top-0 z-10 shadow-md md:sticky">
      <div className="bg-teal-700">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 text-sm">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-white">
            <Image src="/images/categories/default.svg" alt="" width={32} height={32} />
            <span>Quick<span className="text-teal-200">Meds</span></span>
          </Link>
          <form action="/products" role="search" className="order-last flex w-full gap-2 md:order-none md:w-auto md:flex-1">
            <input name="q" placeholder="Search medicines or salts" aria-label="Search medicines" className="input" />
            <button className="btn bg-teal-950 hover:bg-teal-900">Search</button>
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
      </div>
      <nav aria-label="Categories" className="border-b border-teal-100 bg-teal-50">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto whitespace-nowrap px-4 py-2 text-sm font-medium text-teal-800">
          <Link href="/products" className="rounded-full px-3 py-1 hover:bg-teal-700 hover:text-white">All medicines</Link>
          {categories.map((c) => (
            <Link key={c.id} href={`/products?category=${c.slug}`} className="rounded-full px-3 py-1 hover:bg-teal-700 hover:text-white">{c.name}</Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
