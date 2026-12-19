import { describe, expect, it } from "vitest";
import { decideRedirect } from "@/lib/auth/routes";
import { signInErrorMessage, signUpErrorMessage } from "@/lib/auth/messages";
import {
  createOrganizationSchema,
  formDataToObject,
  parseForm,
  signInSchema,
  signUpSchema,
} from "@/lib/validation/auth";

describe("decideRedirect", () => {
  it("sends anonymous visitors of private pages to /ingresar", () => {
    expect(decideRedirect("/panel", false)).toBe("/ingresar");
    expect(decideRedirect("/crear-negocio", false)).toBe("/ingresar");
    expect(decideRedirect("/clientes/123", false)).toBe("/ingresar");
  });
  it("lets anonymous visitors see the public pages", () => {
    expect(decideRedirect("/", false)).toBeNull();
    expect(decideRedirect("/ingresar", false)).toBeNull();
    expect(decideRedirect("/registro", false)).toBeNull();
    expect(decideRedirect("/auth/callback", false)).toBeNull();
  });
  it("sends signed-in users away from public and auth pages", () => {
    expect(decideRedirect("/", true)).toBe("/panel");
    expect(decideRedirect("/ingresar", true)).toBe("/panel");
    expect(decideRedirect("/registro", true)).toBe("/panel");
  });
  it("lets signed-in users reach private pages and the callback", () => {
    expect(decideRedirect("/panel", true)).toBeNull();
    expect(decideRedirect("/crear-negocio", true)).toBeNull();
    expect(decideRedirect("/auth/callback", true)).toBeNull();
  });
  it("does not treat look-alike paths as public", () => {
    expect(decideRedirect("/ingresar-admin", false)).toBe("/ingresar");
    expect(decideRedirect("/authx/callback", false)).toBe("/ingresar");
  });
});

describe("validation", () => {
  it("normalizes the e-mail on sign up", () => {
    const r = parseForm(signUpSchema, { email: "  Ana@Correo.COM ", password: "12345678" });
    expect(r.success && r.data.email).toBe("ana@correo.com");
  });
  it("rejects a bad e-mail and a short password with Spanish messages", () => {
    const r = parseForm(signUpSchema, { email: "ana", password: "123" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.fieldErrors.email).toMatch(/correo válido/);
      expect(r.fieldErrors.password).toMatch(/8 caracteres/);
    }
  });
  it("rejects passwords over 72 characters", () => {
    const r = parseForm(signUpSchema, { email: "a@b.co", password: "x".repeat(73) });
    expect(r.success).toBe(false);
  });
  it("requires a password to sign in", () => {
    const r = parseForm(signInSchema, { email: "a@b.co", password: "" });
    expect(r.success).toBe(false);
  });
  it("trims and bounds the business name", () => {
    const ok = parseForm(createOrganizationSchema, { name: "  Barbería Don Lucho " });
    expect(ok.success && ok.data.name).toBe("Barbería Don Lucho");
    expect(parseForm(createOrganizationSchema, { name: " a " }).success).toBe(false);
    expect(parseForm(createOrganizationSchema, { name: "x".repeat(101) }).success).toBe(false);
  });
  it("treats missing fields as errors, not crashes", () => {
    expect(parseForm(signUpSchema, {}).success).toBe(false);
  });
  it("converts FormData to plain strings", () => {
    const fd = new FormData();
    fd.set("email", "a@b.co");
    expect(formDataToObject(fd)).toEqual({ email: "a@b.co" });
  });
});

describe("auth messages", () => {
  it("does not reveal whether an e-mail exists", () => {
    expect(signInErrorMessage({ code: "invalid_credentials" })).toBe(
      "Correo o contraseña incorrectos.",
    );
    expect(signInErrorMessage({ message: "User not found" })).not.toMatch(/not found|no existe/i);
  });
  it("explains unconfirmed e-mail and rate limits", () => {
    expect(signInErrorMessage({ code: "email_not_confirmed" })).toMatch(/confirmado tu correo/);
    expect(signUpErrorMessage({ code: "over_email_send_rate_limit" })).toMatch(
      /Demasiados intentos/,
    );
  });
});
