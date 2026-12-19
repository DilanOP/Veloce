import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const membershipSchema = z.object({
  role: z.enum(["admin", "member"]),
  organizations: z.object({ id: z.string(), name: z.string() }),
});

export type CurrentOrganization = {
  id: string;
  name: string;
  role: "admin" | "member";
};

/** The signed-in user, verified with Supabase Auth (not just read from the cookie). */
export const getUser = cache(async () => {
  // Supabase reads the current time to check the session. Next.js (Cache Components) requires
  // waiting for a real request first, so that read never lands in a prerender or prefetch.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

/**
 * The user's organization. RLS guarantees only their own memberships come back.
 * A query error throws on purpose: treating it as "no organization" could make the user create a duplicate.
 */
export const getCurrentOrganization = cache(async (): Promise<CurrentOrganization | null> => {
  await connection(); // see getUser()
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("memberships")
    .select("role, organizations(id, name)")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw new Error("No pudimos cargar tu negocio.");
  if (!data) return null;

  const parsed = membershipSchema.parse(data);
  return { ...parsed.organizations, role: parsed.role };
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/ingresar");
  return user;
}

export async function requireOrganization() {
  const user = await requireUser();
  const organization = await getCurrentOrganization();
  if (!organization) redirect("/crear-negocio");
  return { user, organization };
}
