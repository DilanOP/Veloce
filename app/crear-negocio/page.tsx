import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { AuthShell } from "@/components/auth/auth-shell";
import { CreateOrganizationForm } from "@/components/auth/create-organization-form";
import { getCurrentOrganization, requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Crear negocio — Veloce" };

export default async function CreateOrganizationPage() {
  await requireUser();
  if (await getCurrentOrganization()) redirect("/panel");

  return (
    <AuthShell
      title="Crea tu negocio"
      intro="Escribe el nombre de tu negocio. Será tu espacio de trabajo en Veloce."
      footer={
        <form action={signOut}>
          <button type="submit" className="text-brand-accent underline underline-offset-4">
            Salir
          </button>
        </form>
      }
    >
      <CreateOrganizationForm />
    </AuthShell>
  );
}
