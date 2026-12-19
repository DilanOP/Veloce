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
      <p className="mt-10 border-l-2 border-brand-accent pl-4 text-brand-muted">
        Estamos preparando la plataforma. Muy pronto podrás entrar con tu cuenta.
      </p>
    </main>
  );
}
