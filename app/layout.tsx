import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Colo — Diário de amamentação",
  description:
    "Cronometre cada peito e mantenha um diário simples das mamadas do seu bebê.",
  icons: {
    icon: "/icon",
    shortcut: "/icon",
    apple: "/apple-icon",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Colo",
  },
};

export const viewport = {
  themeColor: "#fbf8f3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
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
