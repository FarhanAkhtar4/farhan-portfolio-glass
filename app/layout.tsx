import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import SiteShell from "@/components/SiteShell";

const display = Newsreader({ subsets: ["latin"], variable: "--font-display", display: "swap", style: ["normal", "italic"] });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

const intro = "I build reliable AI agents, backend APIs, and full-stack tools. B.E. AI & ML graduate in Bengaluru.";

export const metadata: Metadata = {
  title: `${profile.name} — ${profile.headline}`,
  description: intro,
  keywords: ["AI/ML Engineer", "Python", "FastAPI", "Next.js", "Agentic AI", "RAG", "MCP", "Bengaluru"],
  authors: [{ name: profile.name }],
  openGraph: { title: `${profile.name} — ${profile.headline}`, description: intro, type: "website", locale: "en_IN" },
  twitter: { card: "summary", title: `${profile.name} — ${profile.headline}`, description: intro },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="font-sans antialiased tracking-[-0.01em]"><SiteShell>{children}</SiteShell></body>
    </html>
  );
}
