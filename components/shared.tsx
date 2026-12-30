"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, ExternalLink, X } from "lucide-react";
import { experience, profile, projects, skills, type Project } from "@/data/portfolio";

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
}

export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async (text: string) => {
    await copyText(text);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }, []);
  return { copied, copy };
}

export function Toast({ msg }: { msg: string | null }) {
  return msg ? (
    <div role="status" data-testid="toast" className="no-print fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 glass-modal rounded-full px-4 py-2 text-sm flex items-center gap-2 whitespace-nowrap">
      <Check size={16} className="text-accent" aria-hidden /> {msg}
    </div>
  ) : null;
}

const walkSteps = [
  { n: "01", t: "Next.js SSE", d: "The Next.js frontend streams the chat over SSE with collapsible tool-call traces, so every tool the agent runs is visible to the user." },
  { n: "02", t: "/mcp JWT Server", d: "Requests hit the stateless Streamable HTTP /mcp server (MCP 1.30.0), authenticated with Bearer JWT, exposing 8 tools: search_restaurants, get_menu, add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order." },
  { n: "03", t: "Fail-Closed Guardrails", d: "FastAPI + PostgreSQL 16 (120 restaurants, 3,000 dishes) enforces SQL predicates: allergen data that is NULL is excluded, diet hierarchy veg / jain / eggetarian / nonveg is respected, closed restaurants are blocked, and prompt-injection text is sanitized." },
  { n: "04", t: "Confirmation Lock", d: "place_order requires a single-use confirmation_id with optimistic cart_version locking — and a second explicit confirmation above ₹2,000. 91/91 backend pytest tests passing." },
];

export function TwiggyWalkthrough() {
  const [step, setStep] = useState(0);
  return (
    <div className="mt-6" aria-label="Interactive Architecture Walkthrough">
      <p className="font-mono text-[11px] uppercase tracking-widest text-accent">Interactive Architecture Walkthrough</p>
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4" role="tablist" aria-label="Walkthrough steps">
        {walkSteps.map((s, i) => (
          <button key={s.n} role="tab" aria-selected={step === i} data-testid={`walk-step-${i}`}
            onClick={() => setStep(i)}
            className={`rounded-2xl border p-3 text-left transition-colors ${step === i ? "border-accent/60 bg-white/[0.07]" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"}`}>
            <span className="font-mono text-[11px] text-accent">{s.n}</span>
            <span className="mt-0.5 block text-sm font-semibold leading-snug">{s.t}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" data-testid="walk-panel" className="mt-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-slate-200">
        {walkSteps[step].d}
      </div>
    </div>
  );
}

export function Drawer({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!project) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [project, onClose]);
  if (!project) return null;
  return (
    <div className="no-print fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={`${project.name} architecture`}>
      <button aria-label="Close drawer" className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div ref={ref} initial={{ x: 48, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.22 }}
        className="glass-modal absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs text-accent">{project.badge}</p>
            <h3 className="mt-1 text-2xl font-semibold">{project.name}</h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="glass glass-hover rounded-full p-2"><X size={18} /></button>
        </div>
        <p className="mt-4 text-slate-300 leading-relaxed">{project.summary}</p>
        {project.id === "twiggy-genie" && <TwiggyWalkthrough />}
        <h4 className="mt-8 font-mono text-xs uppercase tracking-widest text-muted">Architecture</h4>
        <ul className="mt-3 space-y-3">
          {project.architecture.map((a) => (
            <li key={a.slice(0, 32)} className="glass rounded-2xl p-4 text-sm leading-relaxed text-slate-200">{a}</li>
          ))}
        </ul>
        <h4 className="mt-8 font-mono text-xs uppercase tracking-widest text-muted">Stack</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {project.stack.map((s) => <span key={s} className="glass rounded-full px-3 py-1 font-mono text-xs text-slate-300">{s}</span>)}
        </div>
        {project.links && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-canvas hover:bg-white">
                {l.label} <ExternalLink size={14} aria-hidden />
              </a>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export function ResumeSheet({ light }: { light: boolean }) {
  const sheet = light ? "bg-white text-slate-900" : "bg-[#0F131A] text-slate-100";
  const sub = light ? "text-slate-600" : "text-slate-400";
  const line = light ? "border-slate-200" : "border-white/10";
  return (
    <article className={`print-sheet rounded-2xl p-6 sm:p-10 ${sheet}`} aria-label="Resume of Farhan Akhtar Makandar">
      <header className={`border-b ${line} pb-5`}>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{profile.name}</h3>
        <p className="mt-1 font-medium text-accent">{profile.headline}</p>
        <p className={`mt-2 text-sm ${sub}`}>{profile.subheadline}</p>
        <p className={`mt-3 text-sm ${sub}`}>{profile.location} · {profile.email} · {profile.phone}</p>
        <p className={`text-sm ${sub}`}>GitHub: github.com/FarhanAkhtar4 · LinkedIn: linkedin.com/in/farhanmakandar1</p>
        <p className={`mt-2 text-sm ${sub}`}>{profile.availability}. {profile.openTo}.</p>
      </header>
      <section className="mt-6">
        <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Experience</h4>
        {experience.map((e) => (
          <div key={e.org} className="mt-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold">{e.role} — {e.org}</p>
              <p className={`font-mono text-xs ${sub}`}>{e.period}</p>
            </div>
            <ul className={`mt-1 list-disc pl-5 text-sm ${sub}`}>
              {e.points.map((p) => <li key={p.slice(0, 28)}>{p}</li>)}
            </ul>
          </div>
        ))}
      </section>
      <section className="mt-6">
        <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Projects</h4>
        {projects.map((p) => (
          <div key={p.id} className="mt-4">
            <p className="font-semibold">{p.name} <span className={`font-mono text-xs font-normal ${sub}`}>({p.badge})</span></p>
            <p className={`mt-1 text-sm ${sub}`}>{p.summary}</p>
            <p className={`mt-1 font-mono text-xs ${sub}`}>{p.stack.join(" · ")}</p>
          </div>
        ))}
      </section>
      <section className="mt-6">
        <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Technical Skills</h4>
        {skills.map((s) => (
          <p key={s.category} className="mt-2 text-sm"><span className="font-semibold">{s.category}:</span>{" "}
            <span className={sub}>{s.items.join(", ")}</span></p>
        ))}
      </section>
      <section className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Education</h4>
          <p className="mt-2 text-sm font-semibold">{profile.education.degree}</p>
          <p className={`text-sm ${sub}`}>{profile.education.school} · {profile.education.period}</p>
        </div>
        <div>
          <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Certifications &amp; Languages</h4>
          <p className={`mt-2 text-sm ${sub}`}>{profile.certifications.join(" · ")}</p>
          <p className={`text-sm ${sub}`}>{profile.languages.join(" · ")}</p>
        </div>
      </section>
    </article>
  );
}

export { Copy };
