import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CVcheckbyMariam — Ton CV, taillé pour chaque offre",
  description:
    "Obtiens le scoring gratuit de ton CV et une version optimisée, taillée pour l'offre qui t'intéresse et compatible avec les filtres ATS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
