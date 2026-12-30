"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { experience, profile, projects, skills } from "@/data/portfolio";
import { posts, readingMinutes } from "@/content/posts";
import { copyText } from "./shared";
import { useShell } from "./SiteShell";

function SectionHead({ index, title, href, hrefLabel }: { index: string; title: string; href?: string; hrefLabel?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="flex items-baseline gap-3">
        <span className="font-mono text-[11px] tabular-nums text-muted">{index}</span>
        <span className="font-display text-[28px] leading-none">{title}</span>
      </h2>
      {href && (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm text-muted hover:text-ink">
          {hrefLabel} <ArrowRight size={13} aria-hidden />
        </Link>
      )}
    </div>
  );
}

const postText = (slug: string) => {
  const p = posts.find((x) => x.slug === slug)!;
  return `${p.title} ${p.description} ${p.tags.join(" ")} ${p.blocks.map((b) => (b.type === "list" ? b.items.join(" ") : b.type === "code" ? b.code : b.text)).join(" ")}`.toLowerCase();
};

export default function Portfolio() {
  const { openProject, toast } = useShell();
  const [tech, setTech] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const matchTech = (hay: string) => !tech || hay.toLowerCase().includes(tech.toLowerCase().replace(" (workflow)", "").split(" (")[0]);
  const visibleProjects = useMemo(
    () => projects.filter((p) => matchTech(`${p.name} ${p.tags.join(" ")} ${p.stack.join(" ")}`)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tech]
  );
  const visiblePosts = useMemo(
    () => posts.filter((p) => !tech || postText(p.slug).includes(tech.toLowerCase().replace(" (workflow)", "").split(" (")[0])),
    [tech]
  );

  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };

  return (
    <main id="index" className="scroll-mt-16">
      {/* SELECTED WORK — typographic index */}
      <section id="work" className="scroll-mt-16" aria-labelledby="work-h">
        <div id="work-h"><SectionHead index="01" title="Selected Work" /></div>
        {tech && (
          <p className="mt-4 flex items-center gap-3 text-sm text-muted" data-testid="tech-filter-status">
            Filtered by <span className="font-medium text-ink">{tech}</span> — {visibleProjects.length} projects, {visiblePosts.length} notes
            <button onClick={() => setTech(null)} className="underline underline-offset-4 hover:text-ink">Clear</button>
          </p>
        )}
        <div className="mt-6 border-t border-hairline" onMouseLeave={() => setHovered(null)}>
          {visibleProjects.map((p) => (
            <div key={p.id} className="relative">
              <button
                onClick={() => openProject(p)}
                onMouseEnter={() => setHovered(p.id)}
                onFocus={() => setHovered(p.id)}
                data-testid={`work-row-${p.id}`}
                aria-label={`${p.name} — open case study`}
                className={`grid w-full grid-cols-[44px_minmax(0,1fr)] items-baseline gap-x-4 border-b border-hairline py-5 text-left transition-opacity duration-200 sm:grid-cols-[52px_minmax(0,1fr)_auto] ${
                  hovered && hovered !== p.id ? "opacity-35" : "opacity-100"
                }`}
              >
                <span className="font-mono text-xs tabular-nums text-muted">{p.year}</span>
                <span className="min-w-0">
                  <span className="font-display text-[24px] leading-tight">{p.name}</span>
                  <span className="mt-1 block text-[15px] leading-[1.6] text-muted">{p.summary}</span>
                  <span className="mt-2 block font-mono text-[11px] text-muted">{p.stack.slice(0, 4).join(" · ")}</span>
                </span>
                <span className="col-start-2 mt-2 flex items-center gap-2 font-mono text-xs text-muted sm:col-start-3 sm:mt-0">
                  {p.live && <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden />}
                  {p.status}
                  <ArrowUpRight size={13} aria-hidden />
                </span>
              </button>
              {hovered === p.id && (
                <div aria-hidden className="glass pointer-events-none absolute right-4 top-1/2 z-10 hidden w-56 -translate-y-1/2 rounded-xl p-4 lg:block">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Case Study</p>
                  <p className="mt-1.5 text-sm leading-snug">{p.proof[0]}</p>
                  <p className="mt-2 font-mono text-[11px] text-muted">{p.tags.join(" · ")}</p>
                </div>
              )}
            </div>
          ))}
          {visibleProjects.length === 0 && (
            <p className="border-b border-hairline py-6 text-muted">No projects match {tech} yet.</p>
          )}
        </div>
      </section>

      {/* WRITING */}
      <section id="writing" className="mt-20 scroll-mt-16" aria-labelledby="writing-h">
        <div id="writing-h"><SectionHead index="02" title="Writing" href="/writing" hrefLabel="All Field Notes" /></div>
        <div className="mt-6 border-t border-hairline">
          {visiblePosts.map((p) => (
            <Link key={p.slug} href={`/writing/${p.slug}`}
              className="group grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-x-4 border-b border-hairline py-5 sm:grid-cols-[96px_minmax(0,1fr)_auto]">
              <span className="font-mono text-xs tabular-nums text-muted">
                {new Date(`${p.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </span>
              <span className="min-w-0">
                <span className="font-display text-[21px] leading-snug group-hover:underline group-hover:underline-offset-4">{p.title}</span>
                <span className="mt-1 block text-sm leading-[1.6] text-muted">{p.description}</span>
              </span>
              <span className="col-start-2 mt-2 font-mono text-[11px] tabular-nums text-muted sm:col-start-3 sm:mt-0">
                {p.tags.join(" · ")} · {readingMinutes(p)} min
              </span>
            </Link>
          ))}
          {visiblePosts.length === 0 && (
            <p className="border-b border-hairline py-6 text-muted">No notes match {tech} yet.</p>
          )}
        </div>
      </section>

      {/* EXPERIENCE LEDGER */}
      <section id="experience" className="mt-20 scroll-mt-16" aria-labelledby="exp-h">
        <div id="exp-h"><SectionHead index="03" title="Experience &amp; Education" /></div>
        <div className="mt-6 border-t border-hairline">
          {experience.map((e) => (
            <div key={e.org} className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 border-b border-hairline py-5 sm:grid-cols-[96px_minmax(0,1fr)]">
              <span className="font-mono text-xs tabular-nums text-muted">{e.year}</span>
              <div className="min-w-0">
                <p className="font-medium">{e.role}, {e.org} <span className="ml-1 font-mono text-xs tabular-nums text-muted">{e.period}</span></p>
                {e.points.map((pt) => <p key={pt.slice(0, 28)} className="mt-1 text-[15px] leading-[1.65] text-muted">{pt}</p>)}
              </div>
            </div>
          ))}
          <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 border-b border-hairline py-5 sm:grid-cols-[96px_minmax(0,1fr)]">
            <span className="font-mono text-xs tabular-nums text-muted">{profile.education.period}</span>
            <div className="min-w-0">
              <p className="font-medium">{profile.education.degree}</p>
              <p className="mt-1 text-[15px] leading-[1.65] text-muted">{profile.education.school}</p>
            </div>
          </div>
          <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 border-b border-hairline py-4 text-sm sm:grid-cols-[96px_minmax(0,1fr)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Certs</span>
            <p className="text-muted">{profile.certifications.join(" · ")}</p>
          </div>
          <div className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 border-b border-hairline py-4 text-sm sm:grid-cols-[96px_minmax(0,1fr)]">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Lang</span>
            <p className="text-muted">{profile.languages.join(" · ")}</p>
          </div>
        </div>
      </section>

      {/* INLINE STACK */}
      <section id="stack" className="mt-20" aria-labelledby="stack-h">
        <div id="stack-h"><SectionHead index="04" title="Stack" /></div>
        <p className="mt-3 text-sm text-muted">Select a technology to filter the work and notes above.</p>
        <div className="mt-5 border-t border-hairline">
          {skills.map((s) => (
            <div key={s.category} className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 border-b border-hairline py-4 sm:grid-cols-[140px_minmax(0,1fr)]">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{s.category}</span>
              <p className="text-[15px] leading-[1.9]">
                {s.items.map((item, i) => (
                  <span key={item}>
                    <button onClick={() => setTech(tech === item ? null : item)} aria-pressed={tech === item}
                      data-testid={`stack-${item}`}
                      className={tech === item ? "font-semibold underline underline-offset-4" : "text-muted hover:text-ink hover:underline hover:underline-offset-4"}>
                      {item}
                    </button>
                    {i < s.items.length - 1 && <span className="text-muted"> · </span>}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* RESUME & CONTACT CLOSE */}
      <footer id="contact" className="no-print mt-20 border-t border-hairline pt-8">
        <p className="font-display text-[24px] leading-snug">
          <Link href="/resume" className="underline decoration-hairline underline-offset-4 hover:decoration-ink">Resume</Link>
          {" · "}
          <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="underline decoration-hairline underline-offset-4 hover:decoration-ink">Download PDF</a>
        </p>
        <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
          <button onClick={copyEmail} className="text-muted hover:text-ink" aria-label="Copy email address">{profile.email}</button>
          <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="text-muted hover:text-ink">{profile.phone}</a>
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">GitHub</a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">LinkedIn</a>
        </p>
        <p className="mt-10 flex flex-wrap justify-between gap-2 font-mono text-[11px] tabular-nums text-muted">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>Bengaluru, Karnataka, India</span>
        </p>
      </footer>
    </main>
  );
}
