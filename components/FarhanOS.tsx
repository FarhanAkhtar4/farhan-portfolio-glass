"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Asterisk, Award, Download, Github, Linkedin, Mail, Sparkles, X } from "lucide-react";
import { experience, profile, projects } from "@/data/portfolio";
import { universe, certs, toolkit, CATEGORIES, type UniProject } from "@/data/universe";
import { posts, readingMinutes } from "@/content/posts";
import { TwiggyWalkthrough, copyText } from "./shared";
import { useShell } from "./SiteShell";
import AgentConsole from "./os/AgentConsole";
import { AgentTrace, CrazyFX, FluidShader, GuardrailPlayground, Scramble, Skew, TiltCard } from "./os/Crazy";
import { HoldToCopyEmail, MomentumRail } from "./liquid/LiquidGlass";
import { ModeSwitcher, Greeting, PhysicsPlayground, DebugGame, TimeMachine, GitHubPulse, NeuralSphere, ShareCard, type OsMode } from "./os/Round3";
import { QuestSystem, Round4Section } from "./os/Round4";
import { Round5Section } from "./os/Round5";
import dynamic from "next/dynamic";
import { ChangelogButton } from "./os/Changelog";
const Round6Section = dynamic(() => import("./os/Round6").then((m) => m.Round6Section), {
  ssr: false,
  loading: () => (
    <div className="grid gap-6 xl:grid-cols-2" aria-label="Loading Round 6 billion-dollar labs" aria-busy="true">
      {[0,1,2,3].map((i) => <div key={i} className="h-[340px] animate-pulse rounded-[28px] border border-white/10 bg-white/[0.04]" />)}
    </div>
  ),
});
const BeyondSection = dynamic(() => import("./os/Beyond").then((m) => m.BeyondSection), {
  ssr: false,
  loading: () => (
    <div className="grid gap-6 xl:grid-cols-2" aria-label="Loading Round 5 labs" aria-busy="true">
      {[0,1,2,3].map((i) => <div key={i} className="h-[340px] animate-pulse rounded-[28px] border border-white/10 bg-white/[0.04]" />)}
    </div>
  ),
});

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { y: 44, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
  );
}
function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null); const [t, setT] = useState({ x: 0, y: 0 });
  return (
    <motion.div ref={ref} animate={t} transition={{ type: "spring", stiffness: 180, damping: 14, mass: 0.4 }} className="inline-block"
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setT({ x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.3 }); }}
      onMouseLeave={() => setT({ x: 0, y: 0 })}>{children}</motion.div>
  );
}
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null); const [val, setVal] = useState(0); const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; obs.disconnect();
      if (reduce) { setVal(to); return; }
      const start = performance.now();
      const tick = (now: number) => { const p = Math.min(1, (now - start) / 1500); setVal(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el); return () => obs.disconnect();
  }, [to, reduce]);
  return <span ref={ref} className="tabular-nums">{val.toLocaleString("en-IN")}{suffix}</span>;
}
function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null); const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let w = 0, h = 0, raf = 0; const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number }; let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = Array.from({ length: Math.min(80, Math.floor((w * h) / 18000)) }, () => ({
        x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.32, vy: (Math.random() - 0.5) * 0.32, r: Math.random() * 1.5 + 0.6 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.1) { p.x += (dx / d) * 0.9; p.y += (dy / d) * 0.9; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(224,169,62,0.5)"; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 115) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.strokeStyle = `rgba(237,236,232,${(1 - d / 115) * 0.13})`; ctx.stroke(); }
      }
      raf = requestAnimationFrame(draw);
    };
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    resize(); draw();
    window.addEventListener("resize", resize); window.addEventListener("mousemove", onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove); };
  }, [reduce]);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}
function CursorRing() {
  const ref = useRef<HTMLDivElement>(null); const [hot, setHot] = useState(false); const [on, setOn] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setOn(true); let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const move = (e: MouseEvent) => { x = e.clientX; y = e.clientY; setHot(!!(e.target as HTMLElement).closest("a,button,[role='tab']")); };
    const loop = () => { cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; if (ref.current) ref.current.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${hot ? 2.1 : 1})`; raf = requestAnimationFrame(loop); };
    window.addEventListener("mousemove", move); loop();
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, [hot]);
  if (!on) return null;
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[95] h-8 w-8 rounded-full border border-[#E0A93E]/70 mix-blend-difference" style={{ background: hot ? "rgba(224,169,62,0.18)" : "transparent" }} />;
}
const BOOT = ["farhan.os — kernel loaded", "mounting /projects … flagships first", "loading agents: twiggy-genie [LIVE] · clipforge [v0.1]", "guardrails: fail-closed ✓ · tests 91/91 ✓", "welcome, recruiter."];
function Boot() {
  const [gone, setGone] = useState(false); const [lines, setLines] = useState(0); const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { setGone(true); return; }
    const iv = setInterval(() => setLines((l) => Math.min(BOOT.length, l + 1)), 210);
    const t = setTimeout(() => setGone(true), 1450);
    return () => { clearInterval(iv); clearTimeout(t); };
  }, [reduce]);
  return (
    <motion.div aria-hidden initial={false} animate={gone ? { y: "-100%" } : { y: 0 }} transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
      className="pointer-events-none fixed inset-0 z-[96] flex items-center justify-center bg-[#060A16] px-6">
      <div className="font-mono text-[13px] leading-[2] text-[#8FE3D4] sm:text-sm">
        {BOOT.slice(0, lines).map((l) => <p key={l}><span className="text-[#E0A93E]">▸</span> {l}</p>)}
        <p className="animate-pulse text-[#E0A93E]">▍</p>
      </div>
    </motion.div>
  );
}
const CARD_ART: Record<string, { grad: string; glyph: string }> = {
  "twiggy-genie": { grad: "radial-gradient(120% 140% at 15% 0%, #3a2c10 0%, #171106 46%, #0A0F1E 100%)", glyph: "🍜" },
  clipforge: { grad: "radial-gradient(120% 140% at 85% 0%, #0d3532 0%, #071a1c 48%, #0A0F1E 100%)", glyph: "🎬" },
  agentos: { grad: "radial-gradient(120% 140% at 15% 100%, #16264d 0%, #0a1428 48%, #0A0F1E 100%)", glyph: "🤖" },
  pacecheck: { grad: "radial-gradient(120% 140% at 85% 100%, #2b2145 0%, #120e24 48%, #0A0F1E 100%)", glyph: "⏱️" },
};
const MARQUEE = ["PyTorch", "Transformers", "RAG", "LangChain", "Multi-Agent", "LLMs", "Fine-Tuning", "Vector DB", "Agentic AI", "Deep Learning", "CNN", "LSTM", "GANs", "XGBoost", "Next.js", "TypeScript", "AWS", "Cloudflare", "Python", "MCP"];

export default function FarhanOS() {
  const { openProject, toast } = useShell();
  const [cat, setCat] = useState("All");
  const [tech, setTech] = useState<string | null>(null);
  const [uni, setUni] = useState<UniProject | null>(null);
  const [mode, setModeState] = useState<OsMode>("creator");
  const [gameScore, setGameScore] = useState(0);
  useEffect(() => { try { const m = localStorage.getItem("farhanos-mode"); if (m === "recruiter" || m === "hacker" || m === "creator") setModeState(m); } catch {}
    const onMode = (e: Event) => { const m = (e as CustomEvent<string>).detail;
      if (m === "recruiter" || m === "hacker" || m === "creator") { setModeState(m); try { localStorage.setItem("farhanos-mode", m); } catch {} } };
    window.addEventListener("farhanos-mode", onMode); return () => window.removeEventListener("farhanos-mode", onMode); }, []);
  const setMode = (m: OsMode) => { setModeState(m); try { localStorage.setItem("farhanos-mode", m); } catch {} };
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);
  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };

  const visibleUni = useMemo(() => universe.filter((u) => {
    const catOk = cat === "All" || (cat === "Flagship" ? (u.badge ?? "").includes("Flagship") : u.category === cat);
    const techOk = !tech || `${u.name} ${u.stack.join(" ")} ${u.summary}`.toLowerCase().includes(tech.toLowerCase().split(" ")[0]);
    return catOk && techOk;
  }), [cat, tech]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setUni(null); };
    document.addEventListener("keydown", onKey, true); return () => document.removeEventListener("keydown", onKey, true);
  }, []);

  return (
    <div data-mode={mode} data-testid="os-root" className="os-root relative overflow-x-clip bg-[#0A0F1E] text-[#EDECE8]">
      <Boot /><CursorRing /><CrazyFX openProject={openProject} /><QuestSystem />

      {/* HERO — agent console */}
      <section ref={heroRef} id="index" className="relative overflow-hidden px-5 pb-20 pt-28 sm:px-10">
        <FluidShader /><ParticleCanvas />
        <div aria-hidden className="absolute -left-40 top-1/4 h-[480px] w-[480px] rounded-full bg-[#E0A93E]/[0.07] blur-[120px]" />
        <div aria-hidden className="absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[#35C4B5]/[0.07] blur-[120px]" />
        <motion.div style={{ opacity: fade }} className="relative mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <div className="min-w-0">
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.55, duration: 0.6 }}
              className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-white/60">
              <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-[#22C55E] opacity-70" /><span className="h-2 w-2 rounded-full bg-[#22C55E]" /></span>
              Open to AI/ML &amp; Python roles · Bengaluru · can start immediately
            </motion.p>
            <motion.h1 style={{ y: yTitle }} className="mt-6 font-bold uppercase leading-[0.88] tracking-[-0.03em]">
              {["Farhan", "Akhtar"].map((w, i) => (
                <span key={w} className="block overflow-hidden pb-1">
                  <motion.span className="block text-[16vw] sm:text-[13vw] lg:text-[128px]"
                    initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.6 + i * 0.13, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                    {i === 0 ? w : <>{w}<span className="text-[#E0A93E]">.</span></>}
                  </motion.span>
                </span>
              ))}
              <span className="block overflow-hidden pb-2">
                <motion.span className="text-outline block text-[9.5vw] sm:text-[8vw] lg:text-[76px]"
                  initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.88, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                  Makandar
                </motion.span>
              </span>
            </motion.h1>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.05, duration: 0.6 }}>
              <p className="mt-5 text-xl sm:text-2xl">AI/ML &amp; Python <span className="font-display italic text-[#E0A93E]">Software Engineer</span></p>
              <p className="mt-3 font-mono text-[13px] uppercase tracking-[0.16em] text-white/55">FastAPI agent backends · Next.js frontends · RAG &amp; MCP</p>
              <p className="mt-5 max-w-xl text-[16px] leading-[1.7] text-white/70">
                I build agent backends and the frontends that sit on them. Two products below are live —
                Twiggy Genie and ClipForge — and the chat here answers questions about my work.
                The short version is on this page; the playground is further down.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Magnetic><a href="#work" className="inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-7 py-3.5 font-semibold text-[#0A0F1E]">See the work <ArrowDown size={16} aria-hidden /></a></Magnetic>
                <Magnetic>
                  <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-medium backdrop-blur transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
                    <Download size={16} aria-hidden /> Resume PDF
                  </a>
                </Magnetic>
              </div>
              <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] text-white/75">
                <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-[#E0A93E] hover:underline"><Github size={16} aria-hidden /> GitHub</a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-[#E0A93E] hover:underline"><Linkedin size={16} aria-hidden /> LinkedIn</a>
                <button onClick={copyEmail} className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-[#E0A93E] hover:underline"><Mail size={16} aria-hidden /> {profile.email}</button>
                <HoldToCopyEmail />
              </p>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0, y: 34, rotate: 1.2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 1.9, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <AgentConsole />
          </motion.div>
        </motion.div>
      </section>

      {mode === "recruiter" && (
        <section data-testid="recruiter-banner" className="mx-auto max-w-7xl px-5 pb-4 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#E0A93E]/40 bg-white/[0.04] p-6">
            <div><p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]">Recruiter Mode — the short version</p>
            <p className="mt-2 max-w-2xl text-white/75">AI/ML &amp; Python Software Engineer, Bengaluru, immediately available. Flagships: Twiggy Genie (Live, 91/91 tests), ClipForge AI (Live v0.1), AgentOS, PaceCheck. Chaos hidden — resume first.</p></div>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-6 py-3 font-semibold text-black"><Download size={16} aria-hidden /> Download Resume</a>
          </div>
        </section>)}
      {/* MARQUEE */}
      <div aria-hidden className="chaos relative -rotate-1 border-y border-black bg-[#E0A93E] py-3 text-black">
        <div className="marquee-track flex w-max items-center gap-6 pr-6">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-6 whitespace-nowrap text-lg font-bold uppercase tracking-tight">{m} <Asterisk size={20} aria-hidden /></span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section aria-label="Proof, in numbers" className="mx-auto grid max-w-7xl grid-cols-2 gap-px px-5 py-16 sm:px-10 lg:grid-cols-4">
        {[
          { n: 2, s: " live", label: "Products you can open today — Twiggy Genie & ClipForge" },
          { n: 91, s: "/91", label: "Twiggy Genie pytest tests passing" },
          { n: 22, s: "%", label: "Seismic accuracy gain over XGBoost/KNN" },
          { n: 16694, s: "", label: "Seismic records modeled at NIT Calicut" },
        ].map((st, i) => (
          <Reveal key={st.label} delay={i * 0.07} className="border-l border-white/10 px-5 py-2 first:border-l-0">
            <p className="text-5xl font-bold tracking-tight text-[#F4F3EC] sm:text-6xl"><Counter to={st.n} suffix={st.s} /></p>
            <p className="mt-2 max-w-[220px] text-sm leading-snug text-white/55">{st.label}</p>
          </Reveal>
        ))}
      </section>

      {/* FLAGSHIPS */}
      <section id="work" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-8 pt-10 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">01 — Selected work, flagships first</p>
          <Skew><h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-7xl"><Scramble text="SELECTED" /> <span className="font-display font-normal italic text-[#E0A93E]">work</span></h2></Skew>
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {projects.map((p, i) => {
            const art = CARD_ART[p.id] ?? CARD_ART.agentos;
            return (
              <Reveal key={p.id} delay={(i % 2) * 0.08} className="h-full">
                <TiltCard className="h-full">
                <article className="group relative h-full overflow-hidden rounded-[28px] border border-white/10" style={{ background: art.grad }}>
                  <div aria-hidden className="absolute -right-4 top-6 select-none text-[110px] leading-none opacity-25 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">{art.glyph}</div>
                  <div className="relative flex min-h-[340px] flex-col p-7 sm:p-9">
                    <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
                      <span>{p.year}</span><span aria-hidden>·</span>
                      {p.live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22C55E]" aria-hidden />}
                      <span>{p.badge}</span>
                    </p>
                    <h3 className="mt-5 max-w-[85%] text-4xl font-bold leading-[1.02] tracking-tight text-[#F4F3EC] sm:text-5xl">{p.name}</h3>
                    <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-white/70">{p.summary}</p>
                    <p className="mt-4 font-mono text-[11px] leading-relaxed text-white/45">{p.stack.slice(0, 6).join(" · ")}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
                      <button onClick={() => openProject(p)} data-testid={`work-row-${p.id}`} aria-label={`${p.name} — open case study`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.04] active:scale-95">
                        Case study <ArrowUpRight size={15} aria-hidden />
                      </button>
                      {p.links?.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/85 backdrop-blur transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
                          {l.label} <ArrowUpRight size={13} aria-hidden />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>
                </TiltCard>
              </Reveal>
            );
          })}
        </div>
        <Reveal className="mt-8 rounded-[28px] border border-white/10 bg-white/[0.03] p-7 backdrop-blur sm:p-9">
          <div style={{ ["--muted" as string]: "rgba(237,236,232,0.62)", ["--hairline" as string]: "rgba(237,236,232,0.14)", ["--ink" as string]: "#EDECE8" }}>
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/55">
              <Sparkles size={14} className="text-[#E0A93E]" aria-hidden /> Inside Twiggy Genie — interactive architecture walkthrough
            </p>
            <TwiggyWalkthrough />
          </div>
        </Reveal>
      </section>

      {/* HORIZONTAL REEL */}
      <MomentumRail openProject={openProject} />

      {/* UNIVERSE */}
      <section id="universe" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">02 — Other builds</p>
          <Skew><h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-7xl"><Scramble text="OTHER" /> <span className="font-display font-normal italic">builds</span></h2></Skew>
          <p className="mt-4 max-w-2xl text-white/60">Smaller and older builds, kept honest: seismic modelling at NIT Calicut, a RAG system, exam and hiring tools. Filter by category, open a dossier for detail.</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by category">
          {CATEGORIES.map((c) => (
            <button key={c} data-testid={`universe-filter-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${cat === c ? "bg-[#E0A93E] text-black" : "border border-white/18 text-white/65 hover:border-[#E0A93E]/70 hover:text-white"}`}>{c}</button>
          ))}
          <span className="ml-2 font-mono text-xs tabular-nums text-white/45" data-testid="universe-count">{visibleUni.length} shown{tech ? ` · skill: ${tech}` : ""}</span>
          {tech && <button onClick={() => setTech(null)} className="text-sm text-[#E0A93E] underline underline-offset-4">Clear skill</button>}
        </div>
        <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleUni.map((u) => (
              <motion.article key={u.id} layout initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ duration: 0.3 }}
                className="group relative overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03] p-6 backdrop-blur transition hover:border-white/25">
                <div aria-hidden className="absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-25 blur-2xl transition group-hover:opacity-50" style={{ background: u.hue }} />
                <div className="relative">
                  <p className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.16em] text-white/50">
                    <span>{u.category}</span>{u.badge && <span style={{ color: u.hue }}>{u.badge}</span>}
                  </p>
                  <p aria-hidden className="mt-4 text-4xl">{u.glyph}</p>
                  <h3 className="mt-3 text-2xl font-bold leading-tight tracking-tight">{u.name}</h3>
                  <p className="mt-2 line-clamp-3 text-[14px] leading-[1.65] text-white/60">{u.summary}</p>
                  <p className="mt-3 font-mono text-[11px] text-white/40">{u.stack.join(" · ")}</p>
                  <button onClick={() => setUni(u)} data-testid={`uni-open-${u.id}`}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-sm transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
                    Open dossier <ArrowUpRight size={13} aria-hidden />
                  </button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
        {visibleUni.length === 0 && <p className="py-10 text-white/55">Nothing matches that filter — clear it and try again.</p>}
      </section>

      {/* SKILLS CONSTELLATION */}
      <section id="stack" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">03 — What I actually use</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Skills, <span className="font-display font-normal italic">tied to evidence</span></h2>
          <p className="mt-3 text-white/55">No percentage bars. If it is listed here, it is in a shipped project on this page. Tap one to filter the other builds.</p>
        </Reveal>
        <div className="mt-10 space-y-8">
          {toolkit.map((s, si) => (
            <Reveal key={s.category} delay={si * 0.05}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">{s.category}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {s.items.map((item) => (
                  <motion.button key={item} whileHover={{ y: -3, rotate: -1 }} whileTap={{ scale: 0.94 }}
                    onClick={() => { setTech(tech === item ? null : item); setCat("All"); document.getElementById("universe")?.scrollIntoView({ behavior: "smooth" }); }}
                    aria-pressed={tech === item} data-testid={`stack-${item}`}
                    className={`rounded-full border px-4 py-2 text-[15px] transition ${tech === item ? "border-[#E0A93E] bg-[#E0A93E] font-semibold text-black" : "border-white/20 text-white/75 hover:border-[#E0A93E]/70 hover:text-white"}`}>
                    {item}
                  </motion.button>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* EXPERIENCE + WRITING */}
      <section id="experience" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-10 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">05 — Experience & education</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Experience &amp; <span className="font-display font-normal italic">education</span></h2>
        </Reveal>
        <div className="relative mt-12 border-l border-white/12 pl-8 sm:ml-4">
          {[...experience.map((e) => ({ year: e.year, title: `${e.role} — ${e.org}`, period: e.period, body: e.points[0] })),
            { year: profile.education.period, title: profile.education.degree, period: profile.education.school,
              body: `Core coursework: Deep Learning, Neural Networks, Data Structures & Algorithms, Linear Algebra, Probability & Statistics, DBMS. Languages: ${profile.languages.join(", ")}.` },
          ].map((e, i) => (
            <Reveal key={e.title} delay={i * 0.06} className="relative pb-12 last:pb-2">
              <span aria-hidden className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#E0A93E] shadow-[0_0_18px_rgba(224,169,62,0.8)]" />
              <p className="font-mono text-xs tabular-nums text-white/45">{e.year} · {e.period}</p>
              <h3 className="mt-1.5 text-2xl font-semibold tracking-tight">{e.title}</h3>
              <p className="mt-1.5 max-w-2xl leading-[1.65] text-white/60">{e.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="writing" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">06 — Writing</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">I write what I <span className="font-display font-normal italic">learn</span></h2>
        </Reveal>
        <div className="mt-10">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <Link href={`/writing/${p.slug}`} className="group grid items-baseline gap-2 border-t border-white/10 py-7 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:gap-6">
                <span className="font-mono text-xs tabular-nums text-white/45">{new Date(`${p.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
                <span className="min-w-0">
                  <span className="block text-2xl font-semibold leading-snug tracking-tight transition group-hover:translate-x-2 group-hover:text-[#E0A93E] sm:text-3xl">{p.title}</span>
                  <span className="mt-1.5 block max-w-2xl text-[15px] leading-[1.6] text-white/55">{p.description}</span>
                </span>
                <span className="flex items-center gap-3 font-mono text-[11px] text-white/45">
                  {p.tags.join(" · ")} · {readingMinutes(p)} min
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 transition group-hover:rotate-45 group-hover:border-[#E0A93E] group-hover:text-[#E0A93E]"><ArrowUpRight size={16} aria-hidden /></span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <Reveal><Link href="/writing" className="mt-2 inline-flex items-center gap-2 font-medium text-[#E0A93E] hover:underline hover:underline-offset-4">All Field Notes <ArrowUpRight size={15} aria-hidden /></Link></Reveal>
      </section>

      {/* CERTS */}
      <section id="certs" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">07 — Certifications</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Certifications, <span className="font-display font-normal italic">quietly</span></h2>
          <p className="mt-3 text-white/55">IBM · NVIDIA · AWS · Oracle · Accenture · IIT Bombay</p>
        </Reveal>
        <Reveal>
          <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {certs.map((c) => (
              <li key={c.name} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-3.5">
                <Award size={15} className="shrink-0 translate-y-0.5 text-[#E0A93E]" aria-hidden />
                <span className="min-w-0 flex-1 font-medium text-white/85">{c.name}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">{c.issuer} · {c.tag}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-white/50">Languages: {profile.languages.join(", ")}.</p>
        </Reveal>
      </section>

      {/* PLAYGROUND DIVIDER — pitch above, toys below */}
      <section aria-labelledby="playground-h" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-20 sm:px-10">
        <div className="rounded-[28px] border border-dashed border-[#E0A93E]/40 bg-white/[0.02] p-7 sm:p-9">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#35C4B5]">The playground</p>
          <h2 id="playground-h" className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Everything below is <span className="font-display font-normal italic text-[#E0A93E]">for fun</span></h2>
          <p className="mt-3 max-w-2xl leading-[1.7] text-white/65">
            Past this point the portfolio turns into a toy operating system — games, a desktop, simulations
            (labeled as simulations), a neural net you can train. I built it because it was fun and it shows
            how I think about interaction. It is not the pitch. The pitch was above.
          </p>
          <div className="mt-5 space-y-3"><Greeting /><ModeSwitcher mode={mode} setMode={setMode} /></div>
        </div>
      </section>
      {/* AGENT TRACE + GUARDRAIL PLAYGROUND */}
      <section id="lab" data-chaos="true" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — the lab</p>
          <Skew><h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl"><Scramble text="RUN IT." /> <span className="font-display font-normal italic">Break it. It holds.</span></h2></Skew>
        </Reveal>
        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          <Reveal><AgentTrace /></Reveal>
          <Reveal delay={0.08}><GuardrailPlayground /></Reveal>
        </div>
      </section>

      {/* ROUND 3 LAB */}
      <section id="round3" className="chaos mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — physics &amp; games</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Play with <span className="font-display font-normal italic">the system</span></h2>
        </Reveal>
        <div className="mt-10 grid gap-6 xl:grid-cols-2">
          <Reveal><PhysicsPlayground onSkill={(s) => { setTech(s); setCat("All"); document.getElementById("universe")?.scrollIntoView({ behavior: "smooth" }); }} /></Reveal>
          <Reveal delay={0.08}><NeuralSphere /></Reveal>
          <Reveal><DebugGame onScore={setGameScore} /></Reveal>
          <Reveal delay={0.08}><TimeMachine /></Reveal>
          <Reveal><GitHubPulse /></Reveal>
          <Reveal delay={0.08}><ShareCard score={gameScore} /></Reveal>
        </div>
      </section>

      {/* ROUND 4 — QUESTS, BOSS, MUSIC, ASCII, GUESTBOOK, SPEEDRUN */}
      <section id="round4" className="chaos mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — quests &amp; boss fight</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Level up, <span className="font-display font-normal italic">explorer</span></h2>
          <p className="mt-3 max-w-2xl text-white/60">Every interaction earns XP — check the ⚔️ quest log bottom-right. Then fight the boss, sign the wall, hunt the orbs.</p>
        </Reveal>
        <div className="mt-10"><Round4Section /></div>
      </section>

      {/* ROUND 5 — REALITY BEND, CLONES, SANDBOX, UNIVERSE MAP, LORE */}
      <section id="round5" className="chaos mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — sandbox &amp; universe map</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Bend it. <span className="font-display font-normal italic">Build it. Map it.</span></h2>
        </Reveal>
        <div className="mt-10"><Round5Section /></div>
      </section>

      {/* ROUND 5 BEYOND — VOICE, CODE/SQL LABS, PORTAL, PWA, QR, STYLE, ENDLESS */}
      <section id="beyond" className="chaos mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — voice, code &amp; SQL labs</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Speak. Code. <span className="font-display font-normal italic">Try the labs.</span></h2>
          <p className="mt-3 max-w-2xl text-white/60">Voice commands, sandboxed code, guardrail SQL, cross-tab portals, offline PWA — plus Paint &amp; Minesweeper waiting in Desktop Mode (bottom-left).</p>
        </Reveal>
        <div className="mt-10"><BeyondSection /></div>
      </section>

      {/* ROUND 6 — BILLION EDITION */}
      <section id="round6" className="chaos mx-auto max-w-7xl scroll-mt-24 px-5 py-14 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Playground — film, avatar &amp; simulations</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Simulations, <span className="font-display font-normal italic">labeled as such</span></h2>
          <p className="mt-3 max-w-2xl text-white/60">A short film, a talking avatar, a globe, a neural net training in your browser, a RAG retrieval demo and a simulated stock ticker. Fun, and clearly not the pitch — that was above.</p>
        </Reveal>
        <div className="mt-10"><Round6Section /></div>
      </section>

      {/* CONTACT */}
      <footer id="contact" className="relative overflow-hidden border-t border-white/10 px-5 pb-14 pt-24 sm:px-10">
        <div aria-hidden className="absolute left-1/2 top-0 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-[#E0A93E]/[0.08] blur-[130px]" />
        <div className="relative mx-auto max-w-7xl text-center">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/50">Immediately available · {profile.openTo}</p>
            <a href={`mailto:${profile.email}`} className="mt-6 block text-[13vw] font-bold uppercase leading-[0.9] tracking-[-0.02em] transition hover:text-[#E0A93E] lg:text-[150px]">
              Let&apos;s Talk<span className="text-[#E0A93E]">↗</span>
            </a>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Magnetic><button onClick={copyEmail} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black"><Mail size={16} aria-hidden /> {profile.email}</button></Magnetic>
              <Magnetic>
                <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-medium hover:border-[#E0A93E] hover:text-[#E0A93E]"><Download size={16} aria-hidden /> Download PDF</a>
              </Magnetic>
              <Magnetic><Link href="/resume" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-medium hover:border-[#E0A93E] hover:text-[#E0A93E]">View Resume</Link></Magnetic>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-white/60">
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#E0A93E]"><Github size={17} aria-hidden /> GitHub @FarhanAkhtar4</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#E0A93E]"><Linkedin size={17} aria-hidden /> LinkedIn</a>
              <a href="https://huggingface.co/FarhanAkhtar11" target="_blank" rel="noreferrer" className="hover:text-[#E0A93E]">🤗 HuggingFace @FarhanAkhtar11</a>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="hover:text-[#E0A93E]">{profile.phone}</a>
            </div>
            <div className="mt-12 flex justify-center"><ChangelogButton /></div>
            <p className="mt-10 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[11px] tabular-nums text-white/40">
              <span>© {new Date().getFullYear()} {profile.name} · built with Next.js, edited by hand</span>
              <span>Bengaluru, Karnataka, India · Press ⌘K anywhere</span>
            </p>
          </Reveal>
        </div>
      </footer>

      {/* UNIVERSE DOSSIER DRAWER */}
      <AnimatePresence>
        {uni && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setUni(null)}
              className="fixed inset-0 z-[80] bg-black/70 backdrop-blur-sm" aria-hidden />
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}
              role="dialog" aria-modal="true" aria-label={`${uni.name} dossier`} data-testid="uni-drawer"
              className="fixed right-0 top-0 z-[81] flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-white/12 bg-[#101010]/95 p-7 backdrop-blur-xl sm:p-9">
              <button onClick={() => setUni(null)} aria-label="Close dossier" className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-white/20 transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><X size={17} aria-hidden /></button>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: uni.hue }}>{uni.category}{uni.badge ? ` · ${uni.badge}` : ""}</p>
              <p aria-hidden className="mt-6 text-6xl">{uni.glyph}</p>
              <h3 className="mt-4 text-4xl font-bold leading-tight tracking-tight">{uni.name}</h3>
              <p className="mt-4 leading-[1.75] text-white/70">{uni.summary}</p>
              <ul className="mt-6 space-y-3">
                {uni.points.map((pt) => (
                  <li key={pt} className="flex gap-3 leading-[1.65] text-white/75"><span aria-hidden style={{ color: uni.hue }}>▸</span>{pt}</li>
                ))}
              </ul>
              <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.18em] text-white/40">Stack</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {uni.stack.map((s) => <span key={s} className="rounded-full border border-white/18 px-3.5 py-1.5 text-sm text-white/80">{s}</span>)}
              </div>
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="mt-10 inline-flex items-center gap-2 font-medium text-[#E0A93E] hover:underline hover:underline-offset-4">
                <Github size={16} aria-hidden /> More on GitHub @FarhanAkhtar4
              </a>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
