import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";
import SiteShell from "@/components/SiteShell";

const display = Newsreader({ subsets: ["latin"], variable: "--font-display", display: "swap", style: ["normal", "italic"] });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });


const SITE = "https://farhan-portfolio-glass.vercel.app";
export const viewport: Viewport = { themeColor: "#0A0F1E", width: "device-width", initialScale: 1 };
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `${profile.name} — ${profile.headline}`, template: `%s · ${profile.name}` },
  description: "Farhan Akhtar Makandar — AI/ML & Python engineer in Bengaluru. Twiggy Genie (live MCP agent, 91/91 tests), ClipForge AI (live v0.1), NIT Calicut research (+22% over XGBoost/KNN). Resume, work, writing.",
  keywords: ["AI/ML Engineer", "Python", "FastAPI", "Next.js", "Agentic AI", "RAG", "MCP", "Transformers", "PyTorch", "Bengaluru", "Farhan Akhtar Makandar"],
  authors: [{ name: profile.name, url: profile.links.github }],
  creator: profile.name,
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }] },
  appleWebApp: { capable: true, title: "Farhan Makandar", statusBarStyle: "black-translucent" },
  alternates: { canonical: "/" },
  openGraph: { title: "Farhan Akhtar Makandar — AI/ML & Python Software Engineer", description: "Agent backends in FastAPI, frontends in Next.js. Two live products, research at NIT Calicut, resume one click away.",
    url: SITE, siteName: "Farhan Akhtar Makandar", type: "website", locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Farhan Akhtar Makandar — AI/ML & Python Software Engineer" }] },
  twitter: { card: "summary_large_image", title: "Farhan Akhtar Makandar — AI/ML & Python Software Engineer",
    description: "Twiggy Genie (live, 91/91 tests), ClipForge AI (live v0.1), NIT Calicut research. Bengaluru.",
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
