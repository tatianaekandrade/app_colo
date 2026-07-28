import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Colo — Diário de amamentação",
  description:
    "Cronometre cada peito e mantenha um diário simples das mamadas do seu bebê.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
