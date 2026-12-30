"use client";
import { useState } from "react";
import { profile } from "@/data/portfolio";
import { ResumeSheet, copyText } from "./shared";
import { useShell } from "./SiteShell";
import RpgSheet from "./os/RpgSheet";

export default function ResumeHub() {
  const { toast, theme, toggleTheme } = useShell();
  const [rpg, setRpg] = useState(false);
  return (
    <main>
      <section id="resume" aria-labelledby="resume-h">
        <div className="no-print flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Resume</p>
            <h1 id="resume-h" className="mt-3 font-display text-[44px] leading-none">Resume</h1>
            <p className="mt-3 max-w-xl leading-[1.65] text-muted">{profile.availability}. Based in {profile.location}.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <button onClick={() => setRpg((v) => !v)} data-testid="rpg-toggle" aria-pressed={rpg} className="font-semibold text-muted hover:text-ink">{rpg ? "📄 Classic Resume" : "⚔️ RPG Character Sheet"}</button>
            <button onClick={toggleTheme} className="text-muted hover:text-ink">{theme === "dark" ? "Paper Light" : "Dark Graphite"}</button>
            <button onClick={async () => { await copyText(profile.email); toast("Email copied to clipboard"); }} className="text-muted hover:text-ink">Copy Email</button>
            <button onClick={() => window.print()} className="text-muted hover:text-ink">Print</button>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="font-semibold underline underline-offset-4">Download PDF</a>
          </div>
        </div>
        <div className="mt-8">
          {rpg && <RpgSheet />}
          <div className={rpg ? "hidden print:block" : undefined}>
            <ResumeSheet />
          </div>
        </div>
      </section>
    </main>
  );
}
