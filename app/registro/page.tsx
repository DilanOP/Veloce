import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Crear cuenta — Veloce" };

export default function SignUpPage() {
  return (
    <AuthShell
      title="Crea tu cuenta"
      intro="Solo necesitas un correo y una contraseña. Después crearás tu negocio."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link href="/ingresar" className="text-brand-accent underline underline-offset-4">
            Ingresa
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
