import "server-only";
import { createHmac } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { demoUser } from "./demo/data";
import { DEMO_PROFILE_COOKIE, DEMO_SIGNED_OUT_COOKIE, isDemo, parseDemoProfile } from "./demo/mode";

const COOKIE = "qm_session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  return new TextEncoder().encode(value);
}

/** Changes whenever the password does, which invalidates sessions issued before. */
const passwordVersion = (passwordHash: string) =>
  createHmac("sha256", secret()).update(passwordHash).digest("base64url").slice(0, 22);

export async function createSession({ id, passwordHash }: { id: string; passwordHash: string }) {
  const token = await new SignJWT({ pv: passwordVersion(passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** The role is read from the database on every request, never trusted from the cookie. */
export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  // The preview has no accounts: visitors browse as a sample user so every screen can be seen.
  if (isDemo) {
    if (jar.has(DEMO_SIGNED_OUT_COOKIE)) return null;
    return { ...demoUser, ...parseDemoProfile(jar.get(DEMO_PROFILE_COOKIE)?.value) };
  }
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const key = secret();
  let claims;
  try {
    claims = (await jwtVerify(token, key, { algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
  if (!claims.sub) return null;
  const record = await db.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, name: true, email: true, role: true, passwordHash: true },
  });
  if (!record) return null;
  const { passwordHash, ...user } = record;
  return claims.pv === passwordVersion(passwordHash) ? user : null;
});

export async function requireUser(returnTo?: string) {
  const user = await getCurrentUser();
  if (!user) redirect(returnTo ? `/login?next=${encodeURIComponent(returnTo)}` : "/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/");
  return user;
}
