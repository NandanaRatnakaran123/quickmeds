import { describe, expect, it } from "vitest";
import { nameFromEmail, parseDemoProfile } from "@/lib/demo/mode";

describe("preview profile", () => {
  it("makes a name from an email address", () => {
    expect(nameFromEmail("anu.joseph@example.com")).toBe("Anu Joseph");
    expect(nameFromEmail("ravi_k22@example.com")).toBe("Ravi K");
    expect(nameFromEmail("12345@example.com")).toBe("Customer");
  });

  it("ignores a missing or altered cookie", () => {
    expect(parseDemoProfile('{"name":"Anu","email":"anu@example.com","role":"X"}')).toEqual({ name: "Anu", email: "anu@example.com" });
    for (const value of [undefined, "", "not json", "null", '{"name":""}']) {
      expect(parseDemoProfile(value)).toBeUndefined();
    }
  });
});
