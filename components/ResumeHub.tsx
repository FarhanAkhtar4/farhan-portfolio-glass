"use client";
import { useState } from "react";
import { Copy, Download, Moon, Printer, Sun } from "lucide-react";
import { profile } from "@/data/portfolio";
import { ResumeSheet, copyText } from "./shared";
import { useShell } from "./SiteShell";

export default function ResumeHub() {
  const [light, setLight] = useState(false);
  const { toast } = useShell();
  return (
    <main className="mx-auto max-w-shell px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <section id="resume" aria-labelledby="resume-h">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Resume Hub</p>
            <h1 id="resume-h" className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Resume</h1>
            <p className="mt-3 max-w-xl text-slate-300">{profile.availability}. Based in {profile.location}.</p>
          </div>
          <div className="no-print flex flex-wrap gap-2.5">
            <button onClick={() => setLight(!light)} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
              {light ? <Moon size={15} aria-hidden /> : <Sun size={15} aria-hidden />} {light ? "Dark view" : "Light view"}
            </button>
            <button onClick={async () => { await copyText(profile.email); toast("Email copied to clipboard"); }}
              className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
              <Copy size={15} aria-hidden /> Copy Email
            </button>
            <button onClick={() => window.print()} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
              <Printer size={15} aria-hidden /> Print Resume
            </button>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-white">
              <Download size={15} aria-hidden /> Download PDF
            </a>
          </div>
        </div>
        <div className="glass mt-8 rounded-3xl p-2.5 sm:p-4">
          <ResumeSheet light={light} />
        </div>
      </section>
    </main>
  );
}
