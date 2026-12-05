import type { FulfilmentMethod, OrderStatus, PrismaClient } from "@prisma/client";
import { canTransition, prescriptionCutoff } from "./rules";

export class OrderError extends Error {}

type NewOrder = {
  userId: string;
  phone: string;
  fulfilment: FulfilmentMethod;
  address?: string;
  pincode?: string;
  prescriptionId?: string;
  items: { productId: string; quantity: number }[];
};

/** Prices, stock, expiry and prescription needs all come from the database, not the client. */
export function placeOrder(db: PrismaClient, input: NewOrder) {
  return db.$transaction(async (tx) => {
    const now = new Date();
    const products = await tx.product.findMany({ where: { id: { in: input.items.map((i) => i.productId) } } });
    const byId = new Map(products.map((p) => [p.id, p]));
    let totalPaise = 0;
    let needsPrescription = false;

    // A stable order avoids deadlocks between concurrent checkouts.
    const sorted = [...input.items].sort((a, b) => a.productId.localeCompare(b.productId));
    const lines = [];
    for (const { productId, quantity } of sorted) {
      const product = byId.get(productId);
      if (!product) throw new OrderError("A product in your cart no longer exists.");
      // Conditional decrement: fails instead of overselling when two orders race.
      const { count } = await tx.product.updateMany({
        where: { id: productId, isActive: true, expiryDate: { gt: now }, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (count !== 1) throw new OrderError(`${product.name} is unavailable in the requested quantity.`);
      needsPrescription ||= product.requiresPrescription;
      totalPaise += product.pricePaise * quantity;
      lines.push({ productId, quantity, productName: product.name, unitPricePaise: product.pricePaise });
    }

    let prescriptionId: string | null = null;
    if (needsPrescription) {
      if (!input.prescriptionId) throw new OrderError("This order needs a prescription.");
      const { count } = await tx.prescription.updateMany({
        where: {
          id: input.prescriptionId,
          userId: input.userId,
          status: { not: "REJECTED" },
          usedAt: null,
          createdAt: { gt: prescriptionCutoff(now) },
        },
        data: { usedAt: now },
      });
      if (count !== 1) throw new OrderError("That prescription cannot be used. Upload a new one.");
      prescriptionId = input.prescriptionId;
    }

    return tx.order.create({
      data: {
        userId: input.userId,
        phone: input.phone,
        fulfilment: input.fulfilment,
        address: input.address,
        pincode: input.pincode,
        prescriptionId,
        totalPaise,
        items: { create: lines },
      },
    });
  });
}

export function changeOrderStatus(db: PrismaClient, orderId: string, to: OrderStatus) {
  return db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true, prescription: true } });
    if (!order) throw new OrderError("Order not found.");
    if (!canTransition(order.status, to)) throw new OrderError(`Cannot move an order from ${order.status} to ${to}.`);
    if (to !== "CANCELLED" && order.prescription && order.prescription.status !== "APPROVED") {
      throw new OrderError("Approve the prescription before processing this order.");
    }
    // Guard on the old status so a double click cannot restock twice.
    const { count } = await tx.order.updateMany({ where: { id: orderId, status: order.status }, data: { status: to } });
    if (count !== 1) throw new OrderError("The order changed. Reload and try again.");
    if (to !== "CANCELLED") return;
    for (const item of order.items) {
      await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
    }
    if (order.prescriptionId) {
      await tx.prescription.update({ where: { id: order.prescriptionId }, data: { usedAt: null } });
    }
  });
}
