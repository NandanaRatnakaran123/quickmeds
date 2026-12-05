import Image from "next/image";
import Link from "next/link";
import { CategoryTile } from "@/components/category-tile";
import { Hero3D } from "@/components/hero-3d";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";
import { sellableWhere } from "@/lib/catalog";
import { db } from "@/lib/db";
import { discountPercent } from "@/lib/pricing";

export const dynamic = "force-dynamic";

const SERVICES = [
  { title: "Home delivery", text: "Free delivery, or pick up in store", href: "/products", color: "bg-teal-100" },
  { title: "Upload prescription", text: "Reviewed by a pharmacist", href: "/prescriptions", color: "bg-orange-100" },
  { title: "Compare substitutes", text: "Same salt, compare price", href: "#substitutes", color: "bg-indigo-100" },
  { title: "Your orders", text: "See your order status", href: "/orders", color: "bg-rose-100" },
];

const STEPS = [
  ["Find your medicine", "Search by name or salt and add it to your cart."],
  ["Add a prescription", "Needed only for prescription medicines."],
  ["Pharmacist check", "Prescription orders are verified before processing."],
  ["Delivery or pickup", "Get it at home or collect it from the store, and pay in cash."],
];

const FAQS = [
  ["Do I need a prescription?", "Only for medicines marked Rx required. Upload a JPG, PNG or PDF up to 5 MB."],
  ["What is a substitute medicine?", "A product with the same salts, strength and dosage form. Ask your doctor or pharmacist before switching."],
  ["Can I cancel an order?", "The store can cancel an order until it is shipped. Contact the store to request it."],
  ["Do you offer home delivery?", "Yes. Choose home delivery or store pickup at checkout. Home delivery is free."],
  ["How can I pay?", "In cash, on delivery or when you collect your order."],
];

export default async function HomePage() {
  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: { name: "asc" } }),
    db.product.findMany({ where: { ...sellableWhere(), stock: { gt: 0 } }, orderBy: { createdAt: "desc" } }),
  ]);
  const deals = [...products]
    .sort((a, b) => discountPercent(b.mrpPaise, b.pricePaise) - discountPercent(a.mrpPaise, a.pricePaise))
    .slice(0, 4);
  const bestOff = deals[0] ? discountPercent(deals[0].mrpPaise, deals[0].pricePaise) : 0;

  return (
    <div className="space-y-12">
      <section className="grid items-center gap-6 rounded-3xl bg-gradient-to-br from-teal-700 to-teal-900 p-8 text-white md:grid-cols-2">
        <div>
          {bestOff > 0 && <p className="badge mb-3 bg-orange-500 text-white">Up to {bestOff}% off MRP</p>}
          <h1 className="text-3xl md:text-4xl">Your medicines, delivered to your door</h1>
          <p className="mb-6 text-teal-100">Shop everyday healthcare, compare substitutes and order prescription medicines.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="btn bg-orange-600 hover:bg-orange-700">Shop now</Link>
            <Link href="/prescriptions" className="btn-secondary text-slate-900">Upload prescription</Link>
          </div>
        </div>
        <Hero3D />
      </section>

      <section aria-label="Services" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {SERVICES.map((s) => (
          <Link key={s.title} href={s.href} className={`rounded-2xl p-5 transition hover:shadow-md ${s.color}`}>
            <p className="font-semibold">{s.title}</p>
            <p className="text-sm text-slate-600">{s.text}</p>
          </Link>
        ))}
      </section>

      <section>
        <h2 className="section-title">Shop by category</h2>
        <Reveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => <CategoryTile key={c.id} name={c.name} slug={c.slug} />)}
        </Reveal>
      </section>

      <section>
        <div className="flex items-baseline justify-between">
          <h2 className="section-title">Top savings</h2>
          <Link href="/products" className="link text-sm">View all</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section id="substitutes" className="grid scroll-mt-40 items-center gap-6 rounded-3xl bg-orange-50 p-8 md:grid-cols-2">
        <div>
          <h2 className="section-title">Same salt, compare the price</h2>
          <p className="mb-4 text-slate-700">
            Open a medicine to see substitutes with the same salts, strength and dosage form, and how much you would
            save per unit.
          </p>
          <Link href="/products?q=paracetamol" className="btn">Try it with Paracetamol</Link>
        </div>
        <Image src="/images/substitutes.svg" alt="Two medicine packs with the same salt at different prices" width={480} height={320} className="mx-auto h-auto w-full max-w-md" />
      </section>

      <section>
        <h2 className="section-title">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="card">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-teal-700 font-bold text-white">{i + 1}</span>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-slate-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="section-title">Frequently asked questions</h2>
        <div className="space-y-2">
          {FAQS.map(([q, a]) => (
            <details key={q} className="card">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="mt-2 text-sm text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
