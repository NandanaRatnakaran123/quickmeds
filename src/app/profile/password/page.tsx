import type { Metadata } from "next";
import Link from "next/link";
import { PasswordForm } from "@/components/password-form";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Change password" };

export default async function PasswordPage() {
  await requireUser();
  return (
    <>
      <h1>Change password</h1>
      <PasswordForm />
      <Link href="/profile" className="link mt-4 inline-block text-sm">Back to profile</Link>
    </>
  );
}
