// Pure pharmacy business rules. No database or framework imports, so they stay testable.
import type { FulfilmentMethod, OrderStatus } from "@prisma/client";

export const LOW_STOCK_THRESHOLD = 10;
export const EXPIRY_WARNING_DAYS = 90;
export const MAX_QUANTITY_PER_ITEM = 10;
export const PRESCRIPTION_VALID_DAYS = 180;

const DAY_MS = 24 * 60 * 60 * 1000;

export const daysFrom = (now: Date, days: number) => new Date(now.getTime() + days * DAY_MS);

export const isExpired = (expiryDate: Date, now = new Date()) => expiryDate <= now;

export const prescriptionCutoff = (now = new Date()) => daysFrom(now, -PRESCRIPTION_VALID_DAYS);

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export const nextStatuses = (status: OrderStatus) => TRANSITIONS[status];

export const canTransition = (from: OrderStatus, to: OrderStatus) => TRANSITIONS[from].includes(to);

export const FULFILMENT_LABELS: Record<FulfilmentMethod, string> = {
  HOME_DELIVERY: "Home delivery",
  STORE_PICKUP: "Store pickup",
};

/** Pickup orders use the same stages as deliveries, under names that make sense at the counter. */
export function statusLabel(status: OrderStatus, fulfilment: FulfilmentMethod) {
  if (fulfilment === "STORE_PICKUP") {
    if (status === "SHIPPED") return "READY FOR PICKUP";
    if (status === "DELIVERED") return "COLLECTED";
  }
  return status;
}
