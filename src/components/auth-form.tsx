"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "@/actions/auth";
import { FormMessage } from "./form-message";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState(isRegister ? register : login, {});
  return (
    <div className="card mx-auto max-w-sm">
      <h1>{isRegister ? "Create account" : "Log in"}</h1>
      <form action={action} className="space-y-4">
        {next && <input type="hidden" name="next" value={next} />}
        {isRegister && (
          <label className="block">
            <span className="label">Name</span>
            <input name="name" className="input" autoComplete="name" required />
          </label>
        )}
        <label className="block">
          <span className="label">Email</span>
          <input name="email" type="email" className="input" autoComplete="email" required />
        </label>
        <label className="block">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            className="input"
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? 8 : undefined}
            required
          />
        </label>
        <FormMessage state={state} />
        <button className="btn w-full" disabled={pending}>
          {isRegister ? "Register" : "Log in"}
        </button>
      </form>
      <p className="mt-4 text-sm">
        <Link href={`${isRegister ? "/login" : "/register"}${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="link">
          {isRegister ? "Already registered? Log in" : "New here? Create an account"}
        </Link>
      </p>
    </div>
  );
}
