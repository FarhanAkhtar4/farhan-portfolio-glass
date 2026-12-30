"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, Award, Briefcase, Check, Copy, Download, ExternalLink, FileText,
  Github, GraduationCap, Linkedin, Mail, MapPin, Phone, Printer, Sun, Moon, X,
} from "lucide-react";
import { experience, profile, projects, skills, type Project } from "@/data/portfolio";

function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }, []);
  return { copied, copy };
}

function Toast({ show, msg }: { show: boolean; msg: string }) {
  return show ? (
    <div role="status" className="no-print fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 glass-modal rounded-full px-4 py-2 text-sm flex items-center gap-2">
      <Check size={16} className="text-accent" aria-hidden /> {msg}
    </div>
  ) : null;
}

function Drawer({ project, onClose }: { project: Project | null; onClose: () => void }) {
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
        <p className={`mt-3 text-sm ${sub}`}>
          {profile.location} · {profile.email} · {profile.phone}
        </p>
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
          <h4 className="font-mono text-xs uppercase tracking-widest text-accent">Certifications & Languages</h4>
          <p className={`mt-2 text-sm ${sub}`}>{profile.certifications.join(" · ")}</p>
          <p className={`text-sm ${sub}`}>{profile.languages.join(" · ")}</p>
        </div>
      </section>
    </article>
  );
}

function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [light, setLight] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Interactive resume">
      <button aria-label="Close resume" className="no-print fixed inset-0 bg-black/70" onClick={onClose} />
      <motion.div ref={ref} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.22 }}
        className="glass-modal relative mx-auto max-w-3xl rounded-3xl p-3 sm:p-5">
        <div className="no-print mb-3 flex flex-wrap items-center justify-between gap-2 px-2">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Interactive Resume</p>
          <div className="flex gap-2">
            <button onClick={() => setLight(!light)} aria-label="Toggle light or dark resume view" className="glass glass-hover rounded-full p-2">
              {light ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-canvas">
              <Download size={15} aria-hidden /> Download PDF
            </a>
            <button onClick={onClose} aria-label="Close" className="glass glass-hover rounded-full p-2"><X size={16} /></button>
          </div>
        </div>
        <ResumeSheet light={light} />
      </motion.div>
    </div>
  );
}

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.45 } };

export default function Portfolio() {
  const [drawer, setDrawer] = useState<Project | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [light, setLight] = useState(false);
  const { copied, copy } = useCopy();
  const reduce = useReducedMotion();
  const anim = reduce ? {} : fade;

  return (
    <>
      <Toast show={copied} msg="Email copied to clipboard" />
      <Drawer project={drawer} onClose={() => setDrawer(null)} />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />

      <header className="no-print fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6">
        <nav aria-label="Primary" className="glass mx-auto flex max-w-shell items-center justify-between gap-3 rounded-full py-2.5 pl-4 pr-2.5 sm:pl-6">
          <a href="#top" className="flex items-center gap-2.5" aria-label="Farhan Akhtar Makandar — home">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-mono text-sm font-bold text-canvas">FA</span>
            <span className="hidden font-medium sm:block">Farhan Akhtar Makandar</span>
          </a>
          <div className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            {["Projects", "Experience", "Skills", "Resume", "Contact"].map((s) => (
              <a key={s} href={`#${s.toLowerCase()}`} className="hover:text-ink">{s}</a>
            ))}
          </div>
          <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-canvas hover:bg-white">
            <Download size={15} aria-hidden /> <span className="hidden sm:inline">Download Resume</span><span className="sm:hidden">Resume</span>
          </a>
        </nav>
      </header>

      <main id="top" className="mx-auto max-w-shell px-4 sm:px-6">
        {/* HERO */}
        <section className="grid items-center gap-10 pb-20 pt-32 sm:pt-40 lg:grid-cols-[1.25fr_0.75fr]">
          <motion.div {...anim} className="min-w-0">
            <p className="glass inline-flex max-w-full flex-wrap items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs text-slate-300">
              <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
              Open to AI/ML &amp; Python SDE Roles · Bengaluru, IN
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              {profile.name}
              <span className="mt-2 block text-2xl font-semibold text-slate-300 sm:text-4xl">{profile.headline}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">{profile.subheadline}</p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{profile.availability}.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#projects" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-canvas hover:bg-white">
                View Projects <ArrowRight size={17} aria-hidden />
              </a>
              <button onClick={() => setResumeOpen(true)} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium">
                <FileText size={17} aria-hidden /> Open Interactive Resume
              </button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="glass glass-hover rounded-full p-3"><Github size={19} /></a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="glass glass-hover rounded-full p-3"><Linkedin size={19} /></a>
              <button onClick={() => copy(profile.email)} aria-label="Copy email address" className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-3 text-sm">
                <Mail size={17} aria-hidden /> {profile.email} <Copy size={14} className="text-muted" aria-hidden />
              </button>
            </div>
          </motion.div>

          <motion.aside {...anim} className="glass min-w-0 rounded-3xl p-6 sm:p-7" aria-label="Profile snapshot">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Snapshot</p>
            <ul className="mt-5 space-y-4">
              {profile.snapshot.map((s) => (
                <li key={s} className="flex items-start gap-3 border-b border-white/[0.07] pb-4 last:border-0 last:pb-0">
                  <Check size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <span className="font-medium leading-snug">{s}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 flex items-start gap-2 text-sm text-muted">
              <MapPin size={16} className="mt-0.5 shrink-0" aria-hidden /> {profile.location}. {profile.openTo}.
            </p>
          </motion.aside>
        </section>

        {/* PROJECTS */}
        <section id="projects" className="scroll-mt-28 pb-24" aria-labelledby="projects-h">
          <motion.div {...anim}>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Selected Work</p>
            <h2 id="projects-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Projects</h2>
          </motion.div>
          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {projects.map((p) => (
              <motion.article key={p.id} {...anim}
                className={`glass glass-hover flex flex-col rounded-3xl p-6 sm:p-7 ${p.featured ? "md:col-span-2" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold sm:text-2xl">{p.name}</h3>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${p.live ? "border-accent/40 text-accent" : "border-white/15 text-slate-300"}`}>
                    {p.live && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />}{p.badge}
                  </span>
                </div>
                <p className="mt-3 leading-relaxed text-slate-300">{p.summary}</p>

                {p.featured && (
                  <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="Twiggy Genie architecture diagram">
                    {[
                      ["Next.js Frontend", "SSE streaming chat · tool-call traces"],
                      ["Stateless /mcp Server", "Bearer JWT · 8 tools · Streamable HTTP"],
                      ["FastAPI + PostgreSQL 16", "120 restaurants · 3,000 dishes · guardrails"],
                    ].map(([t, d], i) => (
                      <div key={t} className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                        <p className="font-mono text-[11px] text-accent">0{i + 1}</p>
                        <p className="mt-1 font-semibold leading-snug">{t}</p>
                        <p className="mt-1 text-sm text-muted">{d}</p>
                        {i < 2 && <ArrowRight size={16} className="absolute -right-2.5 top-1/2 z-10 hidden -translate-y-1/2 text-muted sm:block" aria-hidden />}
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  {p.stack.slice(0, 6).map((s) => (
                    <span key={s} className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300">{s}</span>
                  ))}
                  {p.stack.length > 6 && <span className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-muted">+{p.stack.length - 6} more</span>}
                </div>

                <div className="mt-auto flex flex-wrap gap-3 pt-6">
                  {p.links?.map((l, i) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                      className={i === 0
                        ? "inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-canvas hover:bg-white"
                        : "glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium"}>
                      {l.label} <ExternalLink size={14} aria-hidden />
                    </a>
                  ))}
                  <button onClick={() => setDrawer(p)} className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium">
                    Read Architecture <ArrowRight size={14} aria-hidden />
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* EXPERIENCE */}
        <section id="experience" className="scroll-mt-28 pb-24" aria-labelledby="exp-h">
          <motion.div {...anim}>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Experience &amp; Education</p>
            <h2 id="exp-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Timeline</h2>
          </motion.div>
          <div className="relative mt-10 space-y-5 border-l border-white/10 pl-6 sm:pl-10">
            {experience.map((e) => (
              <motion.article key={e.org} {...anim} className="glass glass-hover relative rounded-3xl p-6 sm:p-7">
                <span className="absolute -left-[31px] top-7 grid h-5 w-5 place-items-center rounded-full border border-accent/50 bg-canvas sm:-left-[47px]" aria-hidden>
                  <Briefcase size={11} className="text-accent" />
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold">{e.role} · {e.org}</h3>
                  <p className="font-mono text-xs text-muted">{e.period}</p>
                </div>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-slate-300">
                  {e.points.map((pt) => <li key={pt.slice(0, 28)}>{pt}</li>)}
                </ul>
              </motion.article>
            ))}
            <motion.article {...anim} className="glass glass-hover relative rounded-3xl p-6 sm:p-7">
              <span className="absolute -left-[31px] top-7 grid h-5 w-5 place-items-center rounded-full border border-accent/50 bg-canvas sm:-left-[47px]" aria-hidden>
                <GraduationCap size={11} className="text-accent" />
              </span>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-lg font-semibold">{profile.education.degree}</h3>
                <p className="font-mono text-xs text-muted">{profile.education.period}</p>
              </div>
              <p className="mt-2 text-slate-300">{profile.education.school}</p>
              <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                <Award size={16} className="text-accent" aria-hidden /> {profile.certifications.join(" · ")}
              </p>
              <p className="mt-1.5 text-sm text-muted">Languages: {profile.languages.join(" · ")}</p>
            </motion.article>
          </div>
        </section>

        {/* SKILLS */}
        <section id="skills" className="scroll-mt-28 pb-24" aria-labelledby="skills-h">
          <motion.div {...anim}>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Technical Stack</p>
            <h2 id="skills-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Skills</h2>
          </motion.div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2">
            {skills.map((s) => (
              <motion.article key={s.category} {...anim} className="glass glass-hover rounded-3xl p-6 sm:p-7">
                <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{s.category}</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {s.items.map((i) => (
                    <span key={i} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-200">{i}</span>
                  ))}
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* RESUME HUB */}
        <section id="resume" className="scroll-mt-28 pb-24" aria-labelledby="resume-h">
          <motion.div {...anim} className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent">Resume Hub</p>
              <h2 id="resume-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Resume</h2>
            </div>
            <div className="no-print flex flex-wrap gap-2.5">
              <button onClick={() => setLight(!light)} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                {light ? <Moon size={15} aria-hidden /> : <Sun size={15} aria-hidden />} {light ? "Dark view" : "Light view"}
              </button>
              <button onClick={() => copy(profile.email)} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                <Copy size={15} aria-hidden /> Copy Email
              </button>
              <button onClick={() => window.print()} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium">
                <Printer size={15} aria-hidden /> Print Resume
              </button>
              <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-white">
                <Download size={15} aria-hidden /> Download PDF
              </a>
            </div>
          </motion.div>
          <motion.div {...anim} className="glass mt-8 rounded-3xl p-2.5 sm:p-4">
            <ResumeSheet light={light} />
          </motion.div>
        </section>

        {/* CONTACT */}
        <footer id="contact" className="no-print scroll-mt-28 pb-14" aria-labelledby="contact-h">
          <motion.div {...anim} className="glass rounded-3xl p-7 sm:p-10">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Contact</p>
            <h2 id="contact-h" className="mt-2 text-3xl font-bold tracking-tight">Let&apos;s build something production-ready.</h2>
            <p className="mt-3 max-w-2xl text-slate-300">{profile.availability}. Based in {profile.location}.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => copy(profile.email)} className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-canvas hover:bg-white">
                <Mail size={16} aria-hidden /> {profile.email}
              </button>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="glass glass-hover inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium">
                <Phone size={16} aria-hidden /> {profile.phone}
              </a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="glass glass-hover inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium">
                <Linkedin size={16} aria-hidden /> LinkedIn
              </a>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="glass glass-hover inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium">
                <Github size={16} aria-hidden /> GitHub
              </a>
            </div>
          </motion.div>
          <p className="mt-8 flex flex-wrap justify-between gap-2 font-mono text-xs text-muted">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin size={13} aria-hidden /> Bengaluru, Karnataka, India</span>
          </p>
        </footer>
      </main>
    </>
  );
}
