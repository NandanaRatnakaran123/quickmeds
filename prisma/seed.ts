import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { catalog, monthsFromNow, slugify } from "../src/lib/sample-catalog";

const db = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("The seed creates demo accounts and must not run in production.");
  }

  const users = [
    { name: "Admin Pharmacist", email: "admin@quickmeds.local", password: "Admin@12345", role: "ADMIN" as const },
    { name: "Demo Customer", email: "customer@quickmeds.local", password: "Customer@12345", role: "CUSTOMER" as const },
  ];
  for (const { password, ...user } of users) {
    const passwordHash = await bcrypt.hash(password, 12);
    await db.user.upsert({ where: { email: user.email }, update: {}, create: { ...user, passwordHash } });
  }

  let batch = 1000;
  for (const [categoryName, products] of Object.entries(catalog)) {
    const category = await db.category.upsert({
      where: { slug: slugify(categoryName) },
      update: {},
      create: { name: categoryName, slug: slugify(categoryName) },
    });
    for (const [name, saltComposition, dosageForm, packUnits, mrpPaise, pricePaise, stock, requiresPrescription, months, manufacturer] of products) {
      const details = { saltComposition, dosageForm, packUnits };
      await db.product.upsert({
        where: { slug: slugify(name) },
        // Fills the newer columns on rows from an earlier seed without touching stock or price.
        update: { ...details, mrpPaise },
        create: {
          ...details,
          mrpPaise,
          name,
          slug: slugify(name),
          genericName: saltComposition,
          manufacturer,
          description: `${name}. Sample catalog entry; replace with verified product information.`,
          pricePaise,
          stock,
          batchNumber: `QM${++batch}`,
          expiryDate: monthsFromNow(months),
          requiresPrescription,
          categoryId: category.id,
        },
      });
    }
  }
}

main()
  .then(() => console.log("Seed complete."))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
