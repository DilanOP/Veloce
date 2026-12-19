import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Ingresar — Veloce" };

async function ConfirmationNotice({
  searchParams,
}: {
  searchParams: Promise<{ confirmacion?: string }>;
}) {
  const { confirmacion } = await searchParams;
  if (confirmacion !== "pendiente") return null;
  return (
    <p role="status" className="mb-6 text-brand-muted">
      Si ya confirmaste tu correo, ingresa con tu contraseña.
    </p>
  );
}

export default function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ confirmacion?: string }>;
}) {
  return (
    <AuthShell
      title="Ingresa a tu cuenta"
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link href="/registro" className="text-brand-accent underline underline-offset-4">
            Crea una
          </Link>
        </>
      }
    >
      <Suspense fallback={null}>
        <ConfirmationNotice searchParams={searchParams} />
      </Suspense>
      <SignInForm />
    </AuthShell>
  );
}
