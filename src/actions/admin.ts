"use server";

// Every export here is a public endpoint: each one must call requireAdmin() first.
import type { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { DEMO_MESSAGE, isDemo } from "@/lib/demo/mode";
import { rupeesToPaise } from "@/lib/money";
import { changeOrderStatus, OrderError } from "@/lib/orders";
import { requireAdmin } from "@/lib/session";
import { saveProductImage, UploadError } from "@/lib/uploads";
import { productSchema } from "@/lib/validation";
import type { FormState } from "./types";

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export async function saveProduct(productId: string | null, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (isDemo) return { error: DEMO_MESSAGE };
  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { price, mrp, genericName, saltComposition, ...rest } = parsed.data;
  let imageFile: string | undefined;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    try {
      imageFile = await saveProductImage(photo);
    } catch (error) {
      if (error instanceof UploadError) return { error: error.message };
      throw error;
    }
  }
  const data = {
    imageFile,
    mrpPaise: rupeesToPaise(mrp),
    saltComposition: saltComposition || null,
    ...rest,
    genericName: genericName || null,
    pricePaise: rupeesToPaise(price),
    requiresPrescription: formData.get("requiresPrescription") === "on",
    isActive: formData.get("isActive") === "on",
  };
  if (productId) {
    await db.product.update({ where: { id: productId }, data });
  } else {
    const base = slugify(data.name) || "product";
    const taken = await db.product.findUnique({ where: { slug: base } });
    await db.product.create({ data: { ...data, slug: taken ? `${base}-${Date.now()}` : base } });
  }
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<FormState> {
  await requireAdmin();
  if (isDemo) return { error: DEMO_MESSAGE };
  const parsed = z.enum(["CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"]).safeParse(status);
  if (!parsed.success) return { error: "Unknown status." };
  try {
    await changeOrderStatus(db, orderId, parsed.data);
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return {};
}

export async function reviewPrescription(id: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  if (isDemo) return { error: DEMO_MESSAGE };
  const parsed = z
    .object({ decision: z.enum(["APPROVED", "REJECTED"]), note: z.string().trim().max(500) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Invalid review." };
  const { decision, note } = parsed.data;
  if (decision === "REJECTED" && !note) return { error: "Add a note explaining the rejection." };
  const { count } = await db.prescription.updateMany({
    where: { id, status: "PENDING" },
    data: { status: decision, reviewerNote: note || null },
  });
  if (count !== 1) return { error: "This prescription was already reviewed." };
  if (decision === "REJECTED") {
    const waiting = await db.order.findMany({ where: { prescriptionId: id, status: "PENDING" } });
    for (const order of waiting) await changeOrderStatus(db, order.id, "CANCELLED");
  }
  revalidatePath("/", "layout");
  return {};
}
