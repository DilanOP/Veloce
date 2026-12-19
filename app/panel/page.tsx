import type { Metadata } from "next";
import { signOut } from "@/app/auth/actions";
import { requireOrganization } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Panel — Veloce" };

const ROLE_LABEL = { admin: "Administrador", member: "Colaborador" } as const;

export default async function DashboardPage() {
  const { user, organization } = await requireOrganization();

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-6 py-10">
      <header className="flex items-start justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-sm text-brand-muted">Veloce</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{organization.name}</h1>
          <p className="mt-1 text-sm text-brand-muted">
            {user.email} · {ROLE_LABEL[organization.role]}
          </p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-md border border-white/20 px-3 py-2 text-sm hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
          >
            Salir
          </button>
        </form>
      </header>
      <p className="mt-10 max-w-prose text-brand-muted">
        Tu espacio está listo. Aquí irán tus clientes, ventas y tareas.
      </p>
    </main>
  );
}
