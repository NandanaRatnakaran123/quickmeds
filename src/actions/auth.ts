"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { DEMO_MESSAGE, DEMO_PROFILE_COOKIE, DEMO_SIGNED_OUT_COOKIE, isDemo, nameFromEmail, parseDemoProfile } from "@/lib/demo/mode";
import { createSession, destroySession, requireUser } from "@/lib/session";
import { changePasswordSchema, loginSchema, registerSchema, returnPathSchema } from "@/lib/validation";
import type { FormState } from "./types";

// Compared against when the email is unknown, so response time does not reveal accounts.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

const returnPath = (formData: FormData) => returnPathSchema.safeParse(formData.get("next")).data;

/** Preview mode: any valid form signs in, showing the name entered. Nothing is stored on the server. */
async function enterDemo(formData: FormData, email: string, name?: string): Promise<never> {
  const jar = await cookies();
  const previous = parseDemoProfile(jar.get(DEMO_PROFILE_COOKIE)?.value);
  // Logging in again with the same email brings back the name given at registration.
  const profile = { email, name: name ?? (previous?.email === email ? previous.name : nameFromEmail(email)) };
  jar.set(DEMO_PROFILE_COOKIE, JSON.stringify(profile), { httpOnly: true, sameSite: "lax", path: "/" });
  jar.delete(DEMO_SIGNED_OUT_COOKIE);
  redirect(returnPath(formData) ?? "/products");
}

export async function register(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return enterDemo(formData, parsed.data.email, parsed.data.name);
  const { name, email, password } = parsed.data;
  if (await db.user.findUnique({ where: { email } })) return { error: "An account with this email already exists." };
  const user = await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  await createSession(user);
  redirect(returnPath(formData) ?? "/products");
}

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemo) return enterDemo(formData, parsed.data.email);
  const user =await db.user.findUnique({ where: { email: parsed.data.email } });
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
