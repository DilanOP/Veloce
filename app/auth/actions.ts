"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CHECK_EMAIL_MESSAGE, signInErrorMessage, signUpErrorMessage } from "@/lib/auth/messages";
import type { FormState } from "@/lib/auth/types";
import { createClient } from "@/lib/supabase/server";
import {
  createOrganizationSchema,
  formDataToObject,
  parseForm,
  signInSchema,
  signUpSchema,
} from "@/lib/validation/auth";

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const parsed = parseForm(signUpSchema, raw);
  if (!parsed.success)
    return { fieldErrors: parsed.fieldErrors, values: { email: raw.email ?? "" } };

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined,
  });

  if (error) return { error: signUpErrorMessage(error), values: { email: parsed.data.email } };

  // E-mail confirmation off: Supabase returns a session right away.
  if (data.session) redirect("/crear-negocio");

  // Same message whether or not the e-mail already existed (no account enumeration).
  return { message: CHECK_EMAIL_MESSAGE };
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const parsed = parseForm(signInSchema, raw);
  if (!parsed.success)
    return { fieldErrors: parsed.fieldErrors, values: { email: raw.email ?? "" } };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: signInErrorMessage(error), values: { email: parsed.data.email } };

  redirect("/panel");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/ingresar");
}

export async function createOrganization(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const parsed = parseForm(createOrganizationSchema, raw);
  if (!parsed.success) return { fieldErrors: parsed.fieldErrors, values: { name: raw.name ?? "" } };

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) redirect("/ingresar");

  // The only way to create an organization: the database function makes the caller its admin.
  const { error } = await supabase.rpc("create_organization", { org_name: parsed.data.name });
  if (error) {
    return {
      error: "No pudimos crear tu negocio. Inténtalo de nuevo.",
      values: { name: parsed.data.name },
    };
  }

  redirect("/panel");
}
