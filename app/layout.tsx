import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Veloce — Growth & Management",
  description: "Organiza tus clientes, ventas y seguimientos en un solo lugar.",
};

export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CO" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
