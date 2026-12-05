import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { returnPathSchema } from "@/lib/validation";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return <AuthForm mode="register" next={returnPathSchema.safeParse(next).data} />;
}
