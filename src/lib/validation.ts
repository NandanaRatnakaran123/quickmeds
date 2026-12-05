import { z } from "zod";
import { MAX_QUANTITY_PER_ITEM } from "./rules";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
  password: z.string().min(8, "Password needs at least 8 characters").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase(),
  password: z.string().min(1, "Enter your password"),
});

const checkoutFields = {
  phone: z.string().trim().regex(/^\+?[0-9 ]{10,15}$/, "Enter a valid phone number"),
  prescriptionId: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(MAX_QUANTITY_PER_ITEM),
      }),
    )
    .min(1, "Your cart is empty")
    .max(50)
    .refine((items) => new Set(items.map((i) => i.productId)).size === items.length, "Duplicate items in cart"),
};

export const checkoutSchema = z.discriminatedUnion(
  "fulfilment",
  [
    z.object({
      ...checkoutFields,
      fulfilment: z.literal("HOME_DELIVERY"),
      address: z.string({ error: "Enter the full delivery address" }).trim().min(10, "Enter the full delivery address").max(500),
      pincode: z.string({ error: "Enter a 6-digit PIN code" }).trim().regex(/^[1-9][0-9]{5}$/, "Enter a 6-digit PIN code"),
    }),
    // Unknown keys are stripped, so a pickup order never stores an address.
    z.object({ ...checkoutFields, fulfilment: z.literal("STORE_PICKUP") }),
  ],
  { error: "Choose home delivery or store pickup" },
);

const productFields = z.object({
  name: z.string().trim().min(2, "Enter a product name").max(120),
  genericName: z.string().trim().max(120),
  manufacturer: z.string().trim().min(2, "Enter the manufacturer").max(120),
  description: z.string().trim().min(5, "Enter a description").max(2000),
  price: z.coerce.number().positive("Price must be above zero").max(1_000_000),
  mrp: z.coerce.number().positive("MRP must be above zero").max(1_000_000),
  saltComposition: z.string().trim().max(200).transform((v) => v.replace(/\s+/g, " ")),
  dosageForm: z.enum(["TABLET", "CAPSULE", "LIQUID", "DEVICE", "FIRST_AID", "OTHER"]),
  packUnits: z.coerce.number().int().min(1, "Pack size must be at least 1").max(10_000),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").max(1_000_000),
  batchNumber: z.string().trim().min(1, "Enter the batch number").max(40),
  expiryDate: z.coerce.date({ error: "Enter the expiry date" }),
  categoryId: z.string().min(1, "Choose a category"),
});

export const productSchema = productFields.refine((p) => p.mrp >= p.price, {
  message: "Selling price cannot be above MRP",
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "New password needs at least 8 characters").max(72),
    confirmPassword: z.string(),
  })
  .refine((p) => p.newPassword === p.confirmPassword, { message: "The new passwords do not match" })
  .refine((p) => p.newPassword !== p.currentPassword, { message: "Choose a password different from the current one" });

/** Where to go after logging in. Only checkout is allowed, so a crafted link cannot send people to another site. */
export const returnPathSchema = z.string().regex(/^\/checkout(\?buy=[A-Za-z0-9_-]{1,64})?$/);
