import { type DosageForm, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

type Row = [string, string | null, DosageForm, number, number, number, number, boolean, number, string];

function monthsFromNow(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date;
}

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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

  // [name, salt, form, units, mrp, price, stock, needsRx, months to expiry, manufacturer]
  const catalog: Record<string, Row[]> = {
    "Pain Relief": [
      ["Paracetamol 500mg (15 tablets)", "Paracetamol 500mg", "TABLET", 15, 3400, 3000, 120, false, 18, "Demo Pharma Ltd"],
      ["Febrinol 500 (15 tablets)", "Paracetamol 500mg", "TABLET", 15, 2400, 1800, 70, false, 15, "Sample Labs"],
      ["Ibuprofen 400mg (10 tablets)", "Ibuprofen 400mg", "TABLET", 10, 2800, 2500, 80, false, 14, "Demo Pharma Ltd"],
    ],
    "Antibiotics": [
      ["Amoxicillin 500mg (10 capsules)", "Amoxicillin 500mg", "CAPSULE", 10, 11000, 9500, 40, true, 12, "Demo Pharma Ltd"],
      ["Moxiford 500 (10 capsules)", "Amoxicillin 500mg", "CAPSULE", 10, 9000, 6800, 30, true, 11, "Sample Labs"],
      ["Azithromycin 500mg (3 tablets)", "Azithromycin 500mg", "TABLET", 3, 8000, 7200, 6, true, 10, "Demo Pharma Ltd"],
    ],
    "Diabetes Care": [
      ["Metformin 500mg (20 tablets)", "Metformin 500mg", "TABLET", 20, 5000, 4200, 60, true, 20, "Demo Pharma Ltd"],
      ["Glucose Test Strips (50)", null, "DEVICE", 50, 109900, 89900, 25, false, 2, "Demo Pharma Ltd"],
    ],
    "Vitamins and Supplements": [
      ["Vitamin C 500mg (30 tablets)", "Ascorbic acid 500mg", "TABLET", 30, 19900, 15000, 90, false, 16, "Demo Pharma Ltd"],
      ["Vitamin D3 60000 IU (4 capsules)", "Cholecalciferol 60000 IU", "CAPSULE", 4, 13000, 11000, 8, false, 22, "Demo Pharma Ltd"],
    ],
    "First Aid": [
      ["Antiseptic Liquid 250ml", "Chloroxylenol 4.8%", "LIQUID", 1, 16000, 14500, 35, false, 30, "Demo Pharma Ltd"],
      ["Adhesive Bandages (100)", null, "FIRST_AID", 100, 20000, 18000, 50, false, 36, "Demo Pharma Ltd"],
    ],
  };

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
