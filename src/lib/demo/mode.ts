import { z } from "zod";

/**
 * Preview mode shows the whole interface with sample data and no database.
 * It is on when no DATABASE_URL is set, or when DEMO_MODE is "true". Nothing is ever saved.
 */
export const isDemo = !process.env.DATABASE_URL || process.env.DEMO_MODE === "true";

/** Remembers that the preview visitor pressed "Log out". */
export const DEMO_SIGNED_OUT_COOKIE = "qm_demo_signed_out";

export const DEMO_MESSAGE = "This is a preview without a database, so nothing is saved.";

/** The name and email typed at login, kept only in the visitor's own browser. The password is never kept. */
export const DEMO_PROFILE_COOKIE = "qm_demo_profile";

const profileSchema = z.object({ name: z.string().min(1).max(80), email: z.string().max(254) });

/** Reads the cookie, which the visitor can edit, so anything unexpected is ignored. */
export function parseDemoProfile(value: string | undefined) {
  try {
    return profileSchema.safeParse(JSON.parse(value ?? "")).data;
  } catch {
    return undefined;
  }
}

/** Login has no name field, so "anu.joseph@example.com" is shown as "Anu Joseph". */
export function nameFromEmail(email: string) {
  const words = email.split("@")[0].split(/[^\p{L}]+/u).filter(Boolean);
  return words.map((word) => word[0].toUpperCase() + word.slice(1)).join(" ").slice(0, 80) || "Customer";
}
