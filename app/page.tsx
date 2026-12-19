import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-16">
      <h1 className="text-5xl font-semibold tracking-tight sm:text-7xl">
        Veloce
        <span className="mt-3 block text-xl font-normal tracking-normal text-brand-accent sm:text-2xl">
          Growth &amp; Management
        </span>
      </h1>
      <p className="mt-8 max-w-prose text-lg leading-relaxed text-brand-muted">
        Tus clientes, ventas y tareas en un solo lugar, sin hojas de cálculo ni mensajes perdidos.
      </p>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Link
          href="/registro"
          className="rounded-md bg-brand-accent px-5 py-2.5 font-semibold text-brand-bg hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          Crear cuenta
        </Link>
        <Link
          href="/ingresar"
          className="rounded-md border border-white/20 px-5 py-2.5 hover:border-brand-accent hover:text-brand-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        >
          Ingresar
        </Link>
      </div>
    </main>
  );
}
