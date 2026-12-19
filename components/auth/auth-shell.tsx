import Link from "next/link";

export function AuthShell({
  title,
  intro,
  children,
  footer,
}: {
  title: string;
  intro?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-12">
      <Link
        href="/"
        className="text-lg font-semibold tracking-tight text-brand-text hover:text-brand-accent"
      >
        Veloce
      </Link>
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">{title}</h1>
      {intro ? <p className="mt-2 text-brand-muted">{intro}</p> : null}
      <div className="mt-8">{children}</div>
      {footer ? <div className="mt-8 text-sm text-brand-muted">{footer}</div> : null}
    </main>
  );
}
