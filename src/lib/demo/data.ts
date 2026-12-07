// Sample records held in memory for the preview mode. No real people or medical data.
import { catalog, monthsFromNow, slugify } from "@/lib/sample-catalog";

const created = new Date();

export const demoUser = { id: "demo-user", name: "Demo User", email: "demo@example.com", role: "ADMIN" as const };

const categories = Object.keys(catalog).map((name) => ({ id: `demo-${slugify(name)}`, name, slug: slugify(name) }));

const products = Object.values(catalog).flatMap((rows, categoryIndex) =>
  rows.map(([name, saltComposition, dosageForm, packUnits, mrpPaise, pricePaise, stock, requiresPrescription, months, manufacturer]) => ({
    id: `demo-${slugify(name)}`,
    name,
    slug: slugify(name),
    genericName: saltComposition,
    manufacturer,
    description: `${name}. Sample catalog entry; replace with verified product information.`,
    pricePaise,
    mrpPaise,
    saltComposition,
    dosageForm,
    packUnits,
    imageFile: null,
    stock,
    batchNumber: "SAMPLE",
    expiryDate: monthsFromNow(months),
    requiresPrescription,
    isActive: true,
    categoryId: categories[categoryIndex].id,
    category: categories[categoryIndex],
    createdAt: created,
    updatedAt: created,
  })),
);

function sampleOrder(id: string, status: "PENDING" | "DELIVERED", fulfilment: "HOME_DELIVERY" | "STORE_PICKUP", productIndex: number) {
  const product = products[productIndex];
  const delivery = fulfilment === "HOME_DELIVERY";
  return {
    id,
    userId: demoUser.id,
    user: demoUser,
    status,
    totalPaise: product.pricePaise * 2,
    phone: "0000000000",
    fulfilment,
    address: delivery ? "Sample address" : null,
    pincode: delivery ? "000000" : null,
    prescriptionId: null,
    prescription: null,
    items: [{ id: `${id}-item`, orderId: id, productId: product.id, productName: product.name, unitPricePaise: product.pricePaise, quantity: 2 }],
    createdAt: created,
    updatedAt: created,
  };
}

export const demoTables = {
  user: [{ ...demoUser, createdAt: created }],
  category: categories,
  product: products,
  order: [sampleOrder("demo-order-QM000001", "PENDING", "HOME_DELIVERY", 0), sampleOrder("demo-order-QM000002", "DELIVERED", "STORE_PICKUP", 2)],
  prescription: [],
};
