import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import SiteShell from "@/components/SiteShell";

const display = Newsreader({ subsets: ["latin"], variable: "--font-display", display: "swap", style: ["normal", "italic"] });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });


const SITE = "https://farhan-portfolio-glass.vercel.app";
export const viewport: Viewport = { themeColor: "#0B0B09", width: "device-width", initialScale: 1 };
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `FARHAN.OS — ${profile.name} · ML Systems Engineer`, template: "%s · FARHAN.OS" },
  description: "FARHAN.OS v6.0 Billion Edition — an interactive portfolio OS by Farhan Akhtar Makandar, ML Systems Engineer in Bengaluru. Voice commands, code lab, SQL guardrails, desktop apps, quests, boss fights. Twiggy Genie (Live, 91/91 tests), ClipForge AI (Live v0.1), AgentOS, PaceCheck.",
  keywords: ["AI/ML Engineer", "ML Systems Engineer", "Python", "FastAPI", "Next.js", "Agentic AI", "RAG", "MCP", "Transformers", "PyTorch", "Bengaluru", "Farhan Akhtar Makandar"],
  authors: [{ name: profile.name, url: profile.links.github }],
  creator: profile.name,
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
  appleWebApp: { capable: true, title: "FARHAN.OS", statusBarStyle: "black-translucent" },
  alternates: { canonical: "/" },
  openGraph: { title: "FARHAN.OS — Farhan Akhtar Makandar", description: "Don't read this portfolio. Interrogate it. Voice, code lab, SQL guardrails, desktop OS, boss fights — by an ML Systems Engineer in Bengaluru.",
    url: SITE, siteName: "FARHAN.OS", type: "website", locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FARHAN.OS v6.0 — Farhan Akhtar Makandar, ML Systems Engineer" }] },
  twitter: { card: "summary_large_image", title: "FARHAN.OS — Farhan Akhtar Makandar",
    description: "An interactive portfolio OS: voice commands, code lab, guardrail SQL, desktop apps, quests. ML Systems Engineer, Bengaluru.",
    images: ["/og.png"] },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body className="font-sans antialiased tracking-[-0.01em]"><SiteShell>{children}</SiteShell></body>
    </html>
  );
}
