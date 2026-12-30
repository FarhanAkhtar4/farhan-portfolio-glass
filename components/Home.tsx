"use client";
import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowUpRight, Download, Github, Linkedin, Mail } from "lucide-react";
import { experience, profile, projects, skills } from "@/data/portfolio";
import { posts, readingMinutes } from "@/content/posts";
import { useShell } from "./SiteShell";

// The interactive OS is still here — it just isn't the first impression anymore.
const Playground = dynamic(() => import("./FarhanOS"), {
  ssr: false,
  loading: () => <p className="py-16 font-mono text-sm text-[#6b675e]">loading the playground… (it&apos;s a lot, give it a second)</p>,
});

// Smaller builds from the reference portfolio, one line each.
const otherBuilds = [
  ["GitDeploy AI", "Describe an app, get a repo + CI/CD set up on GitHub.", "TypeScript", "https://github.com/FarhanAkhtar4/gitdeploy-ai"],
  ["NEET Prep AI", "180-question exam simulator with anti-cheat and analytics.", "Python", "https://github.com/FarhanAkhtar4/neet-prep-ai"],
  ["TalentScout", "Streamlit chatbot that runs a first technical screening round.", "Python · Streamlit", "https://github.com/FarhanAkhtar4/talent-scout-hiring-assistant"],
  ["Runway Report", "Runway / burn-rate math for bootstrapped founders, as an agent.", "Python", "https://github.com/FarhanAkhtar4/runway-report"],
  ["Account Tally Pro", "Reconciliation and audit trails for account data.", "TypeScript", "https://github.com/FarhanAkhtar4/account-tally-pro"],
  ["WedPlan Pro", "Vendor + budget management for wedding planners.", "Python", "https://github.com/FarhanAkhtar4/wedplan-pro"],
  ["Placement Portfolio Engine", "Resume in, portfolio site out.", "TypeScript · Next.js", "https://github.com/FarhanAkhtar4/placement-portfolio-engine"],
] as const;

const notes = [
  ["dec 2026", "moved the playground behind a toggle. recruiters first, chaos second."],
  ["dec 2026", "twiggy genie guardrails write-up is in /writing if you want the long version."],
  ["ongoing", "clipforge api sleeps on free-tier render. first request is slow, sorry — working on it."],
] as const;

export default function Home() {
  const { openProject } = useShell();
  const [playground, setPlayground] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };

  return (
    <div className="min-h-screen bg-[#f6f4ee] text-[#1c1b17]">
      <main id="index" className="mx-auto w-full max-w-[880px] px-5 pb-20 pt-28 sm:px-8">
        {/* ---------- hero: the 30-second scan ---------- */}
        <p className="font-mono text-[13px] text-[#6b675e]">hello, I&apos;m</p>
        <h1 className="mt-2 font-display text-[44px] font-medium leading-[1.05] tracking-tight sm:text-[64px]">
          Farhan Akhtar Makandar
        </h1>
        <p className="mt-4 max-w-[620px] text-[19px] leading-[1.6]">
          AI/ML &amp; Python software engineer in Bengaluru. I mostly build agent
          backends with FastAPI and the Next.js frontends that sit on top of them.
          Two of those are live right now; the rest of this page is the receipts.
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[13px] text-[#55524a]">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#1e9e52]" aria-hidden />
            open to entry-level AI/ML, GenAI &amp; Python roles — can start immediately
          </span>
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
            className="inline-flex items-center gap-2 rounded-md bg-[#1c1b17] px-5 py-2.5 text-[15px] font-medium text-[#f6f4ee] transition hover:bg-[#33312a]">
            <Download size={16} aria-hidden /> Resume (PDF)
          </a>
          <a href="#work" className="rounded-md border border-[#1c1b17]/25 px-5 py-2.5 text-[15px] font-medium transition hover:border-[#1c1b17]">
            See the work
          </a>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-1 text-[15px]">
            <a className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline" href={profile.links.github} target="_blank" rel="noreferrer"><Github size={16} aria-hidden /> GitHub</a>
            <a className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline" href={profile.links.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden /> LinkedIn</a>
            <button onClick={copyEmail} className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
              <Mail size={16} aria-hidden /> {copied ? "copied ✓" : profile.email}
            </button>
          </span>
        </div>

        <dl className="mt-12 grid gap-6 border-y border-[#1c1b17]/15 py-6 sm:grid-cols-3">
          {[
            ["91/91", "backend tests passing on Twiggy Genie, a live MCP food-ordering agent"],
            ["+22%", "over XGBoost/KNN on seismic time-series at NIT Calicut (16,694 records)"],
            ["2 live", "products you can open today — Twiggy Genie and ClipForge AI v0.1"],
          ].map(([big, small]) => (
            <div key={big}>
              <dt className="font-mono text-[26px] font-medium tabular-nums">{big}</dt>
              <dd className="mt-1 text-[14px] leading-[1.55] text-[#55524a]">{small}</dd>
            </div>
          ))}
        </dl>

        {/* ---------- selected work ---------- */}
        <section id="work" className="mt-16 scroll-mt-24" aria-labelledby="work-h">
          <h2 id="work-h" className="font-mono text-[13px] uppercase tracking-[0.18em] text-[#6b675e]">Selected work</h2>
          <div className="mt-2">
            {projects.map((p) => (
              <article key={p.id} className="border-b border-[#1c1b17]/12 py-7">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="font-display text-[28px] font-medium leading-tight">{p.name}</h3>
                  <span className="font-mono text-[12px] text-[#55524a]">
                    {p.live && <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#1e9e52] align-middle" aria-hidden />}
                    {p.badge}
                  </span>
                </div>
                <p className="mt-2 max-w-[680px] leading-[1.65] text-[#33312a]">{p.summary} {p.proof[0]}</p>
                <p className="mt-3 font-mono text-[12.5px] text-[#6b675e]">{p.stack.join(" · ")}</p>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                  {p.links?.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#14532d] underline-offset-4 hover:underline">
                      {l.label} <ArrowUpRight size={14} aria-hidden />
                    </a>
                  ))}
                  <button onClick={() => openProject(p)} className="underline-offset-4 hover:underline">
                    How it&apos;s built
                  </button>
                </p>
              </article>
            ))}
          </div>

          <h3 className="mt-10 font-mono text-[13px] uppercase tracking-[0.18em] text-[#6b675e]">Other builds</h3>
          <p className="mt-2 text-[15px] text-[#55524a]">Smaller, older, still mine. Code is public if you want to look.</p>
          <ul className="mt-4 divide-y divide-[#1c1b17]/10">
            {otherBuilds.map(([name, desc, lang, href]) => (
              <li key={name} className="flex flex-wrap items-baseline gap-x-3 py-3">
                <a href={href} target="_blank" rel="noreferrer" className="font-medium underline-offset-4 hover:underline">{name}</a>
                <span className="min-w-0 flex-1 text-[15px] text-[#55524a]">{desc}</span>
                <span className="font-mono text-[12px] text-[#6b675e]">{lang}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- experience ---------- */}
        <section id="experience" className="mt-16 scroll-mt-24" aria-labelledby="exp-h">
          <h2 id="exp-h" className="font-mono text-[13px] uppercase tracking-[0.18em] text-[#6b675e]">Experience &amp; education</h2>
          <div className="mt-4 space-y-7">
            {experience.map((e) => (
              <div key={e.org} className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-6">
                <p className="font-mono text-[13px] text-[#6b675e]">{e.period}</p>
                <div>
                  <h3 className="text-[18px] font-semibold">{e.role} — {e.org}</h3>
                  {e.points.map((pt) => <p key={pt} className="mt-1 max-w-[640px] leading-[1.65] text-[#33312a]">{pt}</p>)}
                </div>
              </div>
            ))}
            <div className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-6">
              <p className="font-mono text-[13px] text-[#6b675e]">{profile.education.period}</p>
              <div>
                <h3 className="text-[18px] font-semibold">{profile.education.degree}</h3>
                <p className="mt-1 text-[#33312a]">{profile.education.school}</p>
                <p className="mt-2 text-[15px] text-[#55524a]">
                  Certifications: {profile.certifications.join(" · ")}. Languages: {profile.languages.join(", ")}.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- skills, tied to evidence ---------- */}
        <section className="mt-16" aria-labelledby="skills-h">
          <h2 id="skills-h" className="font-mono text-[13px] uppercase tracking-[0.18em] text-[#6b675e]">What I actually use</h2>
          <p className="mt-2 max-w-[640px] text-[15px] leading-[1.65] text-[#55524a]">
            No percentage bars. If it&apos;s listed here, it&apos;s in a repo or a shipped project above.
            Most of my work is Python and TypeScript, which is an honest summary of my stack.
          </p>
          <div className="mt-5 space-y-3">
            {skills.map((s) => (
              <p key={s.category} className="grid gap-1 sm:grid-cols-[150px_1fr] sm:gap-6">
                <span className="font-mono text-[13px] text-[#6b675e]">{s.category}</span>
                <span className="leading-[1.65]">{s.items.join(", ")}</span>
              </p>
            ))}
          </div>
        </section>

        {/* ---------- writing ---------- */}
        <section className="mt-16" aria-labelledby="writing-h">
          <h2 id="writing-h" className="font-mono text-[13px] uppercase tracking-[0.18em] text-[#6b675e]">Writing</h2>
          <ul className="mt-4 divide-y divide-[#1c1b17]/10">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/writing/${post.slug}`} className="group flex flex-wrap items-baseline gap-x-3 py-4">
                  <span className="min-w-0 flex-1 text-[17px] font-medium group-hover:underline group-hover:underline-offset-4">{post.title}</span>
                  <span className="font-mono text-[12px] text-[#6b675e]">{post.date} · {readingMinutes(post)} min</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- contact + notes ---------- */}
        <section className="mt-16 border-t border-[#1c1b17]/15 pt-10" aria-labelledby="contact-h">
          <h2 id="contact-h" className="font-display text-[32px] font-medium">Want to talk?</h2>
          <p className="mt-2 max-w-[600px] leading-[1.65] text-[#33312a]">
            Email is fastest:{" "}
            <button onClick={copyEmail} className="font-medium underline underline-offset-4">{copied ? "copied ✓" : profile.email}</button>
            {" "}· {profile.phone} · Bengaluru, open to relocating for the right team.
          </p>
          <ul className="mt-8 space-y-1.5 font-mono text-[13px] text-[#6b675e]" aria-label="Site notes">
            {notes.map(([when, what]) => <li key={what}><span className="text-[#55524a]">{when}</span> — {what}</li>)}
          </ul>
        </section>

        {/* ---------- playground, clearly labeled ---------- */}
        <section className="mt-16 rounded-lg border border-dashed border-[#1c1b17]/30 p-6" aria-labelledby="playground-h">
          <h2 id="playground-h" className="font-display text-[26px] font-medium">The playground</h2>
          <p className="mt-2 max-w-[640px] leading-[1.65] text-[#33312a]">
            Fair warning: past this point the portfolio turns into a toy operating system —
            agent chat, a desktop with minesweeper, a boss fight, a neural net you can train.
            I built it because it was fun and because it shows how I think about interaction.
            It is not the pitch. The pitch was above.
          </p>
          <button onClick={() => setPlayground((v) => !v)} aria-expanded={playground}
            className="mt-4 rounded-md border border-[#1c1b17] px-5 py-2.5 text-[15px] font-medium transition hover:bg-[#1c1b17] hover:text-[#f6f4ee]">
            {playground ? "Close the playground" : "Open the playground ↓"}
          </button>
        </section>
      </main>
      {playground && (
        <div className="border-t-4 border-[#1c1b17]">
          <Playground />
        </div>
      )}
      <footer className="mx-auto w-full max-w-[880px] px-5 pb-10 sm:px-8">
        <p className="border-t border-[#1c1b17]/15 pt-6 font-mono text-[12.5px] text-[#6b675e]">
          © {new Date().getFullYear()} Farhan Akhtar Makandar · built with Next.js, edited by hand, deployed on Vercel · press ⌘K if you&apos;re in a hurry
        </p>
      </footer>
    </div>
  );
}
