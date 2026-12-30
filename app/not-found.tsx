import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "404 — Sector not found · FARHAN.OS" };

export default function NotFound() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#0B0B09] px-5 py-24 text-center text-[#EDECE8]">
      <div aria-hidden className="absolute left-1/2 top-1/3 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-[#D6FF4B]/[0.09] blur-[130px]" />
      <div className="relative max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#D6FF4B]">farhan.os · kernel panic (friendly)</p>
        <h1 className="mt-5 text-[26vw] font-bold leading-none tracking-[-0.04em] sm:text-[180px]">
          4<span className="text-[#D6FF4B]">0</span>4
        </h1>
        <p className="font-display text-3xl italic text-white/85">This sector of the universe doesn&apos;t exist.</p>
        <p className="mx-auto mt-4 max-w-md leading-[1.75] text-white/60">
          The guardrail held: unknown route, fail-closed. No fake page was served.
          The real systems — Twiggy Genie, ClipForge, AgentOS — are one portal away.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 rounded-full bg-[#D6FF4B] px-7 py-3.5 font-semibold text-black transition hover:scale-105 active:scale-95">
            🌀 Portal home
          </Link>
          <Link href="/writing" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-medium transition hover:border-[#D6FF4B] hover:text-[#D6FF4B]">
            Field Notes
          </Link>
          <Link href="/resume" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-medium transition hover:border-[#D6FF4B] hover:text-[#D6FF4B]">
            Resume
          </Link>
        </div>
        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.2em] text-white/35">FARHAN.OS v5.0 · $100M Edition · press ⌘K anywhere</p>
      </div>
    </main>
  );
}
