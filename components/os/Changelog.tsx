"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { copyText } from "../shared";
const kicker = "font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6FF4B]";
const btn = "inline-flex items-center gap-2 rounded-full bg-[#D6FF4B] px-5 py-2.5 font-semibold text-black transition hover:scale-105 active:scale-95";
/* ================= Changelog / Billion Edition ================= */
const CHANGELOG: [string, string][] = [
  ["v6.0 — Billion Edition", "Cinematic intro film · AI avatar with voice · visitor globe · real in-browser neural training · RAG simulator with citations · multi-agent city · portfolio stock ticker (simulation) · time capsule · accessibility suite + ? shortcuts · EN/Hindi/Kannada/Urdu i18n."],
  ["v5.0 — $100M Edition", "Voice Command Center · Live Code Lab · SQL Guardrail Lab · Desktop mini-apps (Paint/Minesweeper/Calculator/Notes) · cross-tab portal sync · PWA offline + install · QR portal · Neural Style canvas · Endless Debug + leaderboard · haptics · a11y/perf/SEO polish · in-universe 404."],
  ["v4.x — Reality optional", "Quest/XP · Interview Boss Fight · generative lo-fi · ASCII hero · RPG resume · guestbook · speed-run · reality-bend · portals · clone arena · agent sandbox · universe star map · secret lore."],
  ["v3.x — The Lab", "Physics playground · Recruiter/Hacker/Creator modes · Debug the Agent · Time Machine · live GitHub Pulse · neural sphere · share cards."],
  ["v2.x — Crazier", "WebGL fluid hero · Desktop Mode windows · voice agent · agent trace · guardrail playground · horizontal reel · easter eggs."],
  ["v1.0 — FARHAN.OS", "Boot sequence · Ask Farhan's Agent · neural graph · terminal · Project Universe · skill constellation · certs wall."],
];
export function ChangelogButton() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <button onClick={() => setOpen(true)} data-testid="changelog-open"
        className="rounded-full border border-[#D6FF4B]/60 bg-[#D6FF4B]/10 px-4 py-2 font-mono text-[12px] font-semibold text-[#D6FF4B] transition hover:bg-[#D6FF4B] hover:text-black">
        FARHAN.OS v6.0 · Billion Edition — changelog
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[98] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
            <motion.div initial={{ y: 28, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }}
              role="dialog" aria-modal="true" aria-label="FARHAN.OS changelog" data-testid="changelog-modal"
              className="max-h-[84vh] w-full max-w-2xl overflow-y-auto rounded-[28px] border border-white/15 bg-[#0d0d0b] p-6 text-left sm:p-9"
              onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={kicker}>Changelog</p>
                  <h3 className="mt-1.5 text-3xl font-bold tracking-tight text-white">FARHAN.OS <span className="text-[#D6FF4B]">v6.0</span></h3>
                  <p className="font-display text-lg italic text-white/60">the Billion Edition — budget: unlimited. Satisfaction: shipped.</p>
                </div>
                <button onClick={() => setOpen(false)} data-testid="changelog-close" aria-label="Close changelog"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 text-white transition hover:border-[#D6FF4B] hover:text-[#D6FF4B]"><X size={17} aria-hidden /></button>
              </div>
              <div className="mt-6 space-y-5">
                {CHANGELOG.map(([v, body]) => (
                  <div key={v} className="border-l-2 border-[#D6FF4B]/50 pl-4">
                    <p className="font-mono text-sm font-bold text-white">{v}</p>
                    <p className="mt-1 text-[14px] leading-[1.7] text-white/65">{body}</p>
                  </div>
                ))}
              </div>
              <button onClick={async () => { await copyText("FARHAN.OS v6.0 Billion Edition — cinematic film, AI avatar, neural training, RAG, agent city, stock ticker, time capsule, 4 languages. farhan-portfolio-glass.vercel.app"); }}
                className={`${btn} mt-7`}>Copy release notes</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

