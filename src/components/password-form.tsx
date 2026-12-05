"use client";

import { useActionState } from "react";
import { changePassword } from "@/actions/auth";
import { FormMessage } from "./form-message";

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password (8 characters or more)", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
];

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {});
  return (
    <form action={action} className="card max-w-md space-y-4">
      {FIELDS.map((field) => (
        <label key={field.name} className="block">
          <span className="label">{field.label}</span>
          <input type="password" name={field.name} autoComplete={field.autoComplete} className="input" required />
        </label>
      ))}
      <FormMessage state={state} />
      <button className="btn" disabled={pending}>{pending ? "Saving..." : "Change password"}</button>
    </form>
  );
}
