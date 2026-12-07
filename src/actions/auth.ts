"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEMO_MESSAGE, DEMO_SIGNED_OUT_COOKIE, isDemo } from "@/lib/demo/mode";
import { createSession, destroySession, requireUser } from "@/lib/session";
import { changePasswordSchema, loginSchema, registerSchema, returnPathSchema } from "@/lib/validation";
import type { FormState } from "./types";

// Compared against when the email is unknown, so response time does not reveal accounts.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const returnPath = (formData: FormData) => returnPathSchema.safeParse(formData.get("next")).data;

/** Preview mode: any valid form signs back in as the sample user. Nothing typed is stored. */
async function enterDemo(formData: FormData): Promise<never> {
  (await cookies()).delete(DEMO_SIGNED_OUT_COOKIE);
  redirect(returnPath(formData) ?? "/products");
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return enterDemo(formData);
  const { name, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return { error: "An account with this email already exists." };
  const user = await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  await createSession(user);
  redirect(returnPath(formData) ?? "/products");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return enterDemo(formData);
  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) return { error: "Incorrect email or password." };
  await createSession(user);
  redirect(returnPath(formData) ?? (user.role === "ADMIN" ? "/admin" : "/products"));
}

export async function logout() {
  if (isDemo) (await cookies()).set(DEMO_SIGNED_OUT_COOKIE, "1", { httpOnly: true, sameSite: "lax", path: "/" });
  else await destroySession();
  redirect("/");
}

export async function changePassword(_: FormState, formData: FormData): Promise<FormState> {
  const { id } = await requireUser();
  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return { error: DEMO_MESSAGE };
  const user = await db.user.findUniqueOrThrow({ where: { id } });
  if (!(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) {
    return { error: "Your current password is incorrect." };
  }
  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await db.user.update({ where: { id }, data: { passwordHash } });
  // Keeps this device signed in; every other session stops working.
  await createSession({ id, passwordHash });
  return { success: "Password changed. Other devices have been signed out." };
}
