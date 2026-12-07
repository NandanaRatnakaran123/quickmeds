"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { DEMO_MESSAGE, isDemo } from "@/lib/demo/mode";
import { OrderError, placeOrder } from "@/lib/orders";
import { requireUser } from "@/lib/session";
import { checkoutSchema } from "@/lib/validation";

export async function checkout(input: unknown): Promise<{ orderId: string } | { error: string }> {
  const user = await requireUser();
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return { error: DEMO_MESSAGE };
  try {
    const order = await placeOrder(db, { userId: user.id, ...parsed.data });
    revalidatePath("/", "layout");
    return { orderId: order.id };
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    throw error;
  }
}
