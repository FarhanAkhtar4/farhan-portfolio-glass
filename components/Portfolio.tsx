"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight, Award, Briefcase, Check, Copy, Download, ExternalLink, FileText,
  Github, GraduationCap, Linkedin, Mail, MapPin, Phone,
} from "lucide-react";
import { experience, profile, projects, skills } from "@/data/portfolio";
import { allTags, posts, readingMinutes } from "@/content/posts";
import { TwiggyWalkthrough, copyText } from "./shared";
import { useShell } from "./SiteShell";

const fade = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.45 } };

export default function Portfolio() {
  const { openProject, toast } = useShell();
  const [tag, setTag] = useState("All");
  const [skill, setSkill] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const anim = reduce ? {} : fade;

  const visible = useMemo(() => projects.filter((p) =>
    (tag === "All" || p.tags.includes(tag)) &&
    (!skill || p.stack.some((s) => s.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(s.toLowerCase().split(" ")[0])))
  ), [tag, skill]);

  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };
  const filterBySkill = (s: string) => {
    setSkill((cur) => (cur === s ? null : s));
    document.getElementById("projects")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <main id="top" className="mx-auto max-w-shell px-4 sm:px-6">
      {/* HERO */}
      <section className="grid items-center gap-10 pb-16 pt-32 sm:pt-40 lg:grid-cols-[1.25fr_0.75fr]">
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
            <Link href="/resume" className="glass glass-hover inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium">
              <FileText size={17} aria-hidden /> View Interactive Resume
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href={profile.links.github} target="_blank" rel="noreferrer" aria-label="GitHub profile" className="glass glass-hover rounded-full p-3"><Github size={19} /></a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn profile" className="glass glass-hover rounded-full p-3"><Linkedin size={19} /></a>
            <button onClick={copyEmail} aria-label="Copy email address" className="glass glass-hover inline-flex max-w-full flex-wrap items-center gap-2 rounded-full px-4 py-3 text-sm">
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

      {/* NOW */}
      <motion.section {...anim} aria-labelledby="now-h" className="glass mb-20 rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="now-h" className="font-mono text-xs uppercase tracking-widest text-accent">Now / Currently</h2>
          <span className="font-mono text-xs text-muted">Bengaluru, IN</span>
        </div>
        <p className="mt-3 max-w-3xl leading-relaxed text-slate-200">
          Finishing my B.E. in AI &amp; ML at Yenepoya Institute of Technology (YIT / VTU, 2022–2026), shipping{" "}
          <strong className="font-semibold text-ink">Twiggy Genie</strong> and{" "}
          <strong className="font-semibold text-ink">ClipForge AI</strong>, and writing up the engineering decisions in{" "}
          <Link href="/writing" className="text-accent underline-offset-4 hover:underline">Field Notes</Link>.
          Based in Bengaluru and open to AI/ML &amp; Python SDE roles.
        </p>
      </motion.section>

      {/* PROJECTS */}
      <section id="projects" className="scroll-mt-28 pb-24" aria-labelledby="projects-h">
        <motion.div {...anim}>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Selected Work</p>
          <h2 id="projects-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Projects</h2>
        </motion.div>
        <div className="mt-7 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by tag">
          {allTags.map((t) => (
            <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t} data-testid={`project-tag-${t}`}
              className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${tag === t ? "border-accent/60 bg-white/[0.08] text-ink" : "border-white/10 text-slate-300 hover:bg-white/[0.07]"}`}>
              {t}
            </button>
          ))}
          {skill && (
            <button onClick={() => setSkill(null)} className="rounded-full border border-accent/60 bg-white/[0.08] px-3.5 py-1.5 text-sm text-ink">
              Skill: {skill} ×
            </button>
          )}
          <span className="ml-1 font-mono text-xs text-muted" data-testid="project-count">{visible.length} of {projects.length} projects</span>
        </div>
        <motion.div layout className="mt-7 grid gap-5 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.article key={p.id} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: reduce ? 0 : 0.25 }}
                className={`glass glass-hover flex flex-col rounded-3xl p-6 sm:p-7 ${p.featured ? "md:col-span-2" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold sm:text-2xl">{p.name}</h3>
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs ${p.live ? "border-accent/40 text-accent" : "border-white/15 text-slate-300"}`}>
                    {p.live && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />}{p.badge}
                  </span>
                </div>
                <p className="mt-3 leading-relaxed text-slate-300">{p.summary}</p>
                {p.featured && <TwiggyWalkthrough />}
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <button key={t} onClick={() => setTag(t)} className="rounded-full border border-accent/30 px-2.5 py-1 font-mono text-[11px] text-accent hover:bg-white/[0.07]">{t}</button>
                  ))}
                  {p.stack.slice(0, 6).map((s) => (
                    <button key={s} onClick={() => filterBySkill(s)} aria-label={`Filter projects by ${s}`}
                      className="rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:bg-white/[0.07]">{s}</button>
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
                  <button onClick={() => openProject(p)} className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium">
                    Read Architecture <ArrowRight size={14} aria-hidden />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
          {visible.length === 0 && <p className="glass rounded-3xl p-6 text-slate-300 md:col-span-2">No projects match that filter yet.</p>}
        </motion.div>
      </section>

      {/* LATEST FIELD NOTES */}
      <section id="writing" className="scroll-mt-28 pb-24" aria-labelledby="writing-h">
        <motion.div {...anim} className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Field Notes</p>
            <h2 id="writing-h" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Latest Field Notes</h2>
          </div>
          <Link href="/writing" className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium">
            All notes <ArrowRight size={14} aria-hidden />
          </Link>
        </motion.div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {posts.map((p) => (
            <motion.article key={p.slug} {...anim} className="glass glass-hover flex flex-col rounded-3xl p-6">
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => <span key={t} className="rounded-full border border-accent/30 px-2 py-0.5 font-mono text-[11px] text-accent">{t}</span>)}
              </div>
              <h3 className="mt-4 text-lg font-semibold leading-snug">
                <Link href={`/writing/${p.slug}`} className="hover:text-accent">{p.title}</Link>
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-300">{p.description}</p>
              <p className="mt-4 flex items-center justify-between font-mono text-xs text-muted">
                <span>{readingMinutes(p)} min read</span>
                <Link href={`/writing/${p.slug}`} className="inline-flex items-center gap-1 text-accent">Read <ArrowRight size={13} aria-hidden /></Link>
              </p>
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
          <p className="mt-2 text-sm text-muted">Tap a skill to filter the projects above.</p>
        </motion.div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {skills.map((s) => (
            <motion.article key={s.category} {...anim} className="glass glass-hover rounded-3xl p-6 sm:p-7">
              <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{s.category}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {s.items.map((i) => (
                  <button key={i} onClick={() => filterBySkill(i)} aria-pressed={skill === i}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${skill === i ? "border-accent/60 bg-white/[0.08] text-ink" : "border-white/10 bg-white/[0.03] text-slate-200 hover:bg-white/[0.07]"}`}>
                    {i}
                  </button>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* RESUME PREVIEW STRIP */}
      <motion.section {...anim} aria-labelledby="resume-strip-h" className="glass mb-24 flex flex-col gap-5 rounded-3xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Resume</p>
          <h2 id="resume-strip-h" className="mt-1.5 text-2xl font-bold tracking-tight">View / Download Resume</h2>
          <p className="mt-1.5 text-sm text-slate-300">
            {profile.headline} · {profile.education.degree} ({profile.education.period}) · {profile.certifications.join(" · ")} certified
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href="/resume" className="glass glass-hover inline-flex items-center gap-2 rounded-full px-5 py-3 font-medium">
            <FileText size={16} aria-hidden /> View Resume
          </Link>
          <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-canvas hover:bg-white">
            <Download size={16} aria-hidden /> Download PDF
          </a>
        </div>
      </motion.section>

      {/* CONTACT */}
      <footer id="contact" className="no-print scroll-mt-28 pb-14" aria-labelledby="contact-h">
        <motion.div {...anim} className="glass rounded-3xl p-7 sm:p-10">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Contact</p>
          <h2 id="contact-h" className="mt-2 text-3xl font-bold tracking-tight">Let&apos;s build something production-ready.</h2>
          <p className="mt-3 max-w-2xl text-slate-300">{profile.availability}. Based in {profile.location}.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={copyEmail} className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-canvas hover:bg-white">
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
  );
}
