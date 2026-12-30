import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import SiteShell from "@/components/SiteShell";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.headline}`,
  description: profile.subheadline,
  keywords: ["AI/ML Engineer", "Python", "FastAPI", "Next.js", "Agentic AI", "RAG", "MCP", "Bengaluru"],
  authors: [{ name: profile.name }],
  openGraph: {
    title: `${profile.name} — ${profile.headline}`,
    description: profile.subheadline,
    type: "website",
    locale: "en_IN",
  },
  twitter: { card: "summary", title: `${profile.name} — ${profile.headline}`, description: profile.subheadline },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-sans antialiased"><SiteShell>{children}</SiteShell></body>
    </html>
  );
}
