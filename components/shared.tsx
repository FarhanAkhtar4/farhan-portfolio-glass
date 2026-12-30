"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ExternalLink, X } from "lucide-react";
import { experience, profile, projects, skills, type Project } from "@/data/portfolio";

export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); } catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove();
  }
}

export function Toast({ msg }: { msg: string | null }) {
  return msg ? (
    <div role="status" data-testid="toast" className="glass no-print fixed bottom-24 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm lg:bottom-8">
      <Check size={15} aria-hidden /> {msg}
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
    <div className="mt-8" aria-label="Interactive Architecture Walkthrough">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Interactive Architecture Walkthrough</p>
      <div className="mt-3 grid grid-cols-2 border-t border-hairline lg:grid-cols-4" role="tablist" aria-label="Walkthrough steps">
        {walkSteps.map((s, i) => (
          <button key={s.n} role="tab" aria-selected={step === i} data-testid={`walk-step-${i}`}
            onClick={() => setStep(i)}
            className={`border-b-2 px-2 py-3 text-left transition-colors ${step === i ? "border-ink" : "border-transparent opacity-55 hover:opacity-100"}`}>
            <span className="font-mono text-[11px] tabular-nums text-muted">{s.n}</span>
            <span className="mt-0.5 block text-sm font-medium leading-snug">{s.t}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" data-testid="walk-panel" className="border-b border-hairline py-4 text-sm leading-[1.65] text-muted">
        {walkSteps[step].d}
      </div>
    </div>
  );
}

function DrawerSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{title}</h4>
      <div className="mt-3 text-[15px] leading-[1.65]">{children}</div>
    </section>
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
    <div className="no-print fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={`${project.name} case study`}>
      <button aria-label="Close drawer" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <motion.div ref={ref} initial={{ x: 48, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.22 }}
        className="glass absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto p-6 sm:p-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 font-mono text-xs tabular-nums text-muted">
              {project.live && <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden />}
              {project.year} · {project.badge}
            </p>
            <h3 className="mt-2 font-display text-4xl leading-none">{project.name}</h3>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-full border border-hairline p-2 hover:bg-surface"><X size={17} /></button>
        </div>
        <p className="mt-4 leading-[1.65] text-muted">{project.summary}</p>
        {project.id === "twiggy-genie" && <TwiggyWalkthrough />}
        <DrawerSection title="Problem"><p>{project.problem}</p></DrawerSection>
        <DrawerSection title="Constraints">
          <ul className="space-y-2.5">{project.constraints.map((c) => <li key={c.slice(0, 32)} className="border-l border-hairline pl-4">{c}</li>)}</ul>
        </DrawerSection>
        <DrawerSection title="Architecture Decisions">
          <ul className="space-y-2.5">{project.decisions.map((c) => <li key={c.slice(0, 32)} className="border-l border-hairline pl-4">{c}</li>)}</ul>
        </DrawerSection>
        <DrawerSection title="Verified Proof">
          <ul className="space-y-2.5">{project.proof.map((c) => <li key={c.slice(0, 32)} className="border-l border-hairline pl-4">{c}</li>)}</ul>
        </DrawerSection>
        <DrawerSection title="Stack">
          <p className="font-mono text-[13px] leading-relaxed text-muted">{project.stack.join(" · ")}</p>
        </DrawerSection>
        {project.links && (
          <DrawerSection title="Links">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {project.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium underline decoration-hairline underline-offset-4 hover:decoration-ink">
                  {l.label} <ExternalLink size={13} aria-hidden />
                </a>
              ))}
            </div>
          </DrawerSection>
        )}
      </motion.div>
    </div>
  );
}

export function ResumeSheet() {
  return (
    <article className="print-sheet border border-hairline bg-surface p-6 sm:p-10" aria-label="Resume of Farhan Akhtar Makandar">
      <header className="border-b border-hairline pb-5">
        <h3 className="font-display text-3xl leading-tight">{profile.name}</h3>
        <p className="mt-1 font-medium">{profile.headline}</p>
        <p className="mt-2 text-sm text-muted">{profile.subheadline}</p>
        <p className="mt-3 text-sm text-muted">{profile.location} · {profile.email} · {profile.phone}</p>
        <p className="text-sm text-muted">GitHub: github.com/FarhanAkhtar4 · LinkedIn: linkedin.com/in/farhanmakandar1</p>
        <p className="mt-2 text-sm text-muted">{profile.availability}. {profile.openTo}.</p>
      </header>
      <section className="mt-6">
        <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Experience</h4>
        {experience.map((e) => (
          <div key={e.org} className="mt-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold">{e.role} — {e.org}</p>
              <p className="font-mono text-xs tabular-nums text-muted">{e.period}</p>
            </div>
            <ul className="mt-1 list-disc pl-5 text-sm text-muted">
              {e.points.map((p) => <li key={p.slice(0, 28)}>{p}</li>)}
            </ul>
          </div>
        ))}
      </section>
      <section className="mt-6">
        <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Projects</h4>
        {projects.map((p) => (
          <div key={p.id} className="mt-4">
            <p className="font-semibold">{p.name} <span className="font-mono text-xs font-normal text-muted">({p.badge})</span></p>
            <p className="mt-1 text-sm text-muted">{p.summary}</p>
            <p className="mt-1 font-mono text-xs text-muted">{p.stack.join(" · ")}</p>
          </div>
        ))}
      </section>
      <section className="mt-6">
        <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Technical Skills</h4>
        {skills.map((s) => (
          <p key={s.category} className="mt-2 text-sm"><span className="font-semibold">{s.category}:</span>{" "}
            <span className="text-muted">{s.items.join(", ")}</span></p>
        ))}
      </section>
      <section className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Education</h4>
          <p className="mt-2 text-sm font-semibold">{profile.education.degree}</p>
          <p className="text-sm text-muted">{profile.education.school} · {profile.education.period}</p>
        </div>
        <div>
          <h4 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Certifications &amp; Languages</h4>
          <p className="mt-2 text-sm text-muted">{profile.certifications.join(" · ")}</p>
          <p className="text-sm text-muted">{profile.languages.join(" · ")}</p>
        </div>
      </section>
    </article>
  );
}
