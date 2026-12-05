import { describe, expect, it } from "vitest";
import { changePasswordSchema } from "@/lib/validation";

describe("change password", () => {
  const valid = { currentPassword: "OldPass123", newPassword: "NewPass123", confirmPassword: "NewPass123" };

  it("accepts a matching new password", () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects mismatched, short or unchanged passwords", () => {
    expect(changePasswordSchema.safeParse({ ...valid, confirmPassword: "Other1234" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...valid, newPassword: "short", confirmPassword: "short" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ ...valid, currentPassword: "NewPass123" }).success).toBe(false);
  });
});
