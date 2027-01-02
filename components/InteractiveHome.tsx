"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Asterisk, Download, Github, Linkedin, Mail, Sparkles } from "lucide-react";
import { experience, profile, projects, skills, type Project } from "@/data/portfolio";
import { posts, readingMinutes } from "@/content/posts";
import { TwiggyWalkthrough, copyText } from "./shared";
import { useShell } from "./SiteShell";

/* ---------- helpers ---------- */
function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { y: 44, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}

function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ x: 0, y: 0 });
  return (
    <motion.div ref={ref} animate={t} transition={{ type: "spring", stiffness: 180, damping: 14, mass: 0.4 }}
      className="inline-block"
      onMouseMove={(e) => { const r = ref.current!.getBoundingClientRect(); setT({ x: (e.clientX - r.left - r.width / 2) * 0.32, y: (e.clientY - r.top - r.height / 2) * 0.32 }); }}
      onMouseLeave={() => setT({ x: 0, y: 0 })}>
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [val, setVal] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; obs.disconnect();
      if (reduce) { setVal(to); return; }
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1500);
        setVal(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    obs.observe(el); return () => obs.disconnect();
  }, [to, reduce]);
  return <span ref={ref} className="tabular-nums">{val.toLocaleString("en-IN")}{suffix}</span>;
}

/* Mouse-reactive particle constellation */
function ParticleCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    const mouse = { x: -9999, y: -9999 };
    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let pts: P[] = [];
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(90, Math.floor((w * h) / 16000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 130 && d > 0.1) { p.x += (dx / d) * 0.9; p.y += (dy / d) * 0.9; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(23,128,111,0.55)"; ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 115) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(247,239,220,${(1 - d / 115) * 0.14})`; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    resize(); draw();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("mousemove", onMove); };
  }, [reduce]);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />;
}

function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    setOn(true);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const move = (e: MouseEvent) => {
      x = e.clientX; y = e.clientY;
      setHot(!!(e.target as HTMLElement).closest("a,button,[role='tab']"));
    };
    const loop = () => {
      cx += (x - cx) * 0.16; cy += (y - cy) * 0.16;
      if (ref.current) ref.current.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%) scale(${hot ? 2.1 : 1})`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", move); loop();
    return () => { window.removeEventListener("mousemove", move); cancelAnimationFrame(raf); };
  }, [hot]);
  if (!on) return null;
  return <div ref={ref} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[95] h-8 w-8 rounded-full border border-[#0E5A52]/70 mix-blend-difference transition-[background] duration-200" style={{ background: hot ? "rgba(23,128,111,0.18)" : "transparent" }} />;
}

function Preloader() {
  const [gone, setGone] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => { const t = setTimeout(() => setGone(true), reduce ? 60 : 850); return () => clearTimeout(t); }, [reduce]);
  return (
    <motion.div aria-hidden initial={false} animate={gone ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
      className="pointer-events-none fixed inset-0 z-[96] flex items-center justify-center bg-[#07332F]">
      <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="font-display text-3xl italic text-[#F7EFDC]">
        Farhan <span className="text-[#0E5A52]">✳</span> Makandar
      </motion.p>
    </motion.div>
  );
}

/* ---------- project card with tilt ---------- */
const CARD_ART: Record<string, { grad: string; glyph: string }> = {
  "twiggy-genie": { grad: "radial-gradient(120% 140% at 15% 0%, #0E5A52 0%, #07332F 46%, #07332F 100%)", glyph: "🍜" },
  clipforge: { grad: "radial-gradient(120% 140% at 85% 0%, #0E5A52 0%, #07332F 48%, #07332F 100%)", glyph: "🎬" },
  agentos: { grad: "radial-gradient(120% 140% at 15% 100%, #07332F 0%, #07332F 48%, #07332F 100%)", glyph: "🤖" },
  pacecheck: { grad: "radial-gradient(120% 140% at 85% 100%, #07332F 0%, #07332F 48%, #07332F 100%)", glyph: "⏱️" },
};

function ProjectCard({ p, i, onOpen }: { p: Project; i: number; onOpen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  const art = CARD_ART[p.id] ?? CARD_ART.agentos;
  return (
    <Reveal delay={(i % 2) * 0.08}>
      <div ref={ref} style={{ perspective: 1100 }}>
        <motion.article
          animate={{ rotateX: tilt.rx, rotateY: tilt.ry }} transition={{ type: "spring", stiffness: 160, damping: 18 }}
          onMouseMove={(e) => {
            const r = ref.current!.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            setTilt({ rx: (0.5 - py) * 7, ry: (px - 0.5) * 9, gx: px * 100, gy: py * 100 });
          }}
          onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 })}
          className="group relative overflow-hidden rounded-[28px] border border-white/10"
          style={{ background: art.grad, transformStyle: "preserve-3d" }}>
          <div aria-hidden className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: `radial-gradient(420px circle at ${tilt.gx}% ${tilt.gy}%, rgba(23,128,111,0.14), transparent 65%)` }} />
          <div aria-hidden className="absolute -right-4 top-6 select-none text-[120px] leading-none opacity-25 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">{art.glyph}</div>
          <div className="relative flex min-h-[380px] flex-col p-7 sm:p-9" style={{ transform: "translateZ(38px)" }}>
            <p className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
              <span>{p.year}</span><span aria-hidden>·</span>
              {p.live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#17806F]" aria-hidden />}
              <span>{p.badge}</span>
            </p>
            <h3 className="mt-5 max-w-[85%] text-4xl font-bold leading-[1.02] tracking-tight text-[#F7EFDC] sm:text-5xl">{p.name}</h3>
            <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-white/70">{p.summary}</p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-white/45">{p.stack.slice(0, 5).join(" · ")}</p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              <button onClick={onOpen} data-testid={`work-row-${p.id}`} aria-label={`${p.name} — open case study`}
                className="inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.04] active:scale-95">
                Case study <ArrowUpRight size={15} aria-hidden />
              </button>
              {p.links?.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2.5 text-sm text-white/85 backdrop-blur transition hover:border-[#0E5A52] hover:text-[#0E5A52]">
                  {l.label} <ArrowUpRight size={13} aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </motion.article>
      </div>
    </Reveal>
  );
}

const MARQUEE = ["AI Agents", "MCP Servers", "RAG Pipelines", "FastAPI", "Next.js", "LangGraph", "PyTorch", "Fail-Closed Guardrails", "SSE Streaming", "FFmpeg"];

export default function InteractiveHome() {
  const { openProject, toast } = useShell();
  const [tech, setTech] = useState<string | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const yTitle = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const ySub = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);

  const match = (hay: string) => !tech || hay.toLowerCase().includes(tech.toLowerCase().replace(" (workflow)", "").split(" (")[0]);
  const visibleProjects = useMemo(() => projects.filter((p) => match(`${p.name} ${p.tags.join(" ")} ${p.stack.join(" ")}`)), [tech]); // eslint-disable-line react-hooks/exhaustive-deps
  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };

  return (
    <div className="relative overflow-x-clip bg-[#07332F] text-[#F7EFDC]">
      <Preloader />
      <CursorRing />

      {/* HERO */}
      <section ref={heroRef} id="index" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-5 pb-16 pt-28 sm:px-10">
        <ParticleCanvas />
        <div aria-hidden className="absolute -left-40 top-1/4 h-[480px] w-[480px] rounded-full bg-[#0E5A52]/[0.07] blur-[120px]" />
        <div aria-hidden className="absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[#17806F]/[0.06] blur-[120px]" />
        <motion.div style={{ opacity: fade }} className="relative mx-auto w-full max-w-6xl">
          <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.6 }}
            className="flex flex-wrap items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-white/60">
            <span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-[#17806F] opacity-70" /><span className="h-2 w-2 rounded-full bg-[#17806F]" /></span>
            Open to roles · Immediate · Bengaluru, India
          </motion.p>
          <motion.h1 style={{ y: yTitle }} className="mt-6 font-bold uppercase leading-[0.88] tracking-[-0.03em]">
            {["Farhan", "Akhtar"].map((w, i) => (
              <span key={w} className="block overflow-hidden pb-1">
                <motion.span className="block text-[17vw] sm:text-[15vw] lg:text-[172px]"
                  initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.0 + i * 0.13, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                  {i === 0 ? w : <>{w}<span className="text-[#0E5A52]">.</span></>}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-2">
              <motion.span className="text-outline block text-[11.5vw] sm:text-[10vw] lg:text-[116px]"
                initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.28, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}>
                Builds AI Agents
              </motion.span>
            </span>
          </motion.h1>
          <motion.div style={{ y: ySub }} className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.45, duration: 0.6 }}
              className="max-w-xl text-lg leading-[1.65] text-white/70">
              {profile.intro} <span className="font-display italic text-[#F7EFDC]">{profile.subheadline}</span>
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.58, duration: 0.6 }}
              className="flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href="#work" className="inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-7 py-3.5 font-semibold text-black">See the work <ArrowDown size={16} aria-hidden /></a>
              </Magnetic>
              <Magnetic>
                <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-medium backdrop-blur transition hover:border-[#0E5A52] hover:text-[#0E5A52]">
                  <Download size={16} aria-hidden /> Resume PDF
                </a>
              </Magnetic>
            </motion.div>
          </motion.div>
        </motion.div>
        <motion.a href="#work" aria-label="Scroll to work" animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 text-white/50"><ArrowDown size={20} aria-hidden /></motion.a>
      </section>

      {/* MARQUEE */}
      <div aria-hidden className="relative -rotate-1 border-y border-[#07332F] bg-[#0E5A52] py-3 text-[#F7EFDC]">
        <div className="marquee-track flex w-max items-center gap-6 pr-6">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i} className="flex items-center gap-6 whitespace-nowrap text-lg font-bold uppercase tracking-tight">
              {m} <Asterisk size={20} aria-hidden />
            </span>
          ))}
        </div>
      </div>

      {/* STATS */}
      <section aria-label="Verified numbers" className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden px-5 py-16 sm:px-10 lg:grid-cols-4">
        {[
          { n: 91, s: "/91", label: "Twiggy Genie pytest tests passing" },
          { n: 8, s: "", label: "MCP tools behind Bearer JWT" },
          { n: 3000, s: "", label: "Dishes seeded across 120 restaurants" },
          { n: 16694, s: "", label: "Seismic records · 22% accuracy gain at NIT Calicut" },
        ].map((st, i) => (
          <Reveal key={st.label} delay={i * 0.07} className="border-l border-white/10 px-5 py-2 first:border-l-0">
            <p className="text-5xl font-bold tracking-tight text-[#F7EFDC] sm:text-6xl"><Counter to={st.n} suffix={st.s} /></p>
            <p className="mt-2 max-w-[210px] text-sm leading-snug text-white/55">{st.label}</p>
          </Reveal>
        ))}
      </section>

      {/* WORK */}
      <section id="work" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-8 pt-10 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0E5A52]">01 — Selected Work</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-7xl">Things I&apos;ve <span className="font-display font-normal italic text-[#0E5A52]">shipped</span></h2>
          <p className="mt-4 max-w-xl text-white/60">Hover to tilt, click for the full case study. Two of these are live in production right now.</p>
        </Reveal>
        {tech && (
          <p className="mt-6 text-sm text-white/60" data-testid="tech-filter-status">
            Filtered by <span className="font-semibold text-[#0E5A52]">{tech}</span> — {visibleProjects.length} project{visibleProjects.length === 1 ? "" : "s"}{" "}
            <button onClick={() => setTech(null)} className="underline underline-offset-4 hover:text-white">Clear</button>
          </p>
        )}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {visibleProjects.map((p, i) => <ProjectCard key={p.id} p={p} i={i} onOpen={() => openProject(p)} />)}
        </div>
        {visibleProjects.length === 0 && <p className="py-10 text-white/55">No projects match {tech} yet.</p>}

        <Reveal className="mt-8 rounded-[28px] border border-white/10 bg-white/[0.03] p-7 backdrop-blur sm:p-9">
          <div style={{ ["--muted" as string]: "rgba(247,239,220,0.62)", ["--hairline" as string]: "rgba(247,239,220,0.14)", ["--ink" as string]: "#F7EFDC" }}>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-white/55">
            <Sparkles size={14} className="text-[#0E5A52]" aria-hidden /> Inside Twiggy Genie — try the request trace
          </p>
          <TwiggyWalkthrough />
          </div>
        </Reveal>
      </section>

      {/* SKILLS */}
      <section id="stack" className="mx-auto max-w-6xl px-5 py-20 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0E5A52]">02 — Stack</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Tap a skill, <span className="font-display font-normal italic">filter the proof</span></h2>
        </Reveal>
        <div className="mt-10 space-y-8">
          {skills.map((s, si) => (
            <Reveal key={s.category} delay={si * 0.05}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">{s.category}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {s.items.map((item) => (
                  <motion.button key={item} whileHover={{ y: -3, rotate: -1 }} whileTap={{ scale: 0.94 }}
                    onClick={() => { setTech(tech === item ? null : item); document.getElementById("work")?.scrollIntoView({ behavior: "smooth" }); }}
                    aria-pressed={tech === item} data-testid={`stack-${item}`}
                    className={`rounded-full border px-4 py-2 text-[15px] transition ${tech === item ? "border-[#0E5A52] bg-[#E9A319] font-semibold text-black" : "border-white/20 text-white/75 hover:border-[#0E5A52]/70 hover:text-white"}`}>
                    {item}
                  </motion.button>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* WRITING */}
      <section id="writing" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-10 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0E5A52]">03 — Field Notes</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">I write what I <span className="font-display font-normal italic">learn</span></h2>
        </Reveal>
        <div className="mt-10">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.06}>
              <Link href={`/writing/${p.slug}`} className="group grid items-baseline gap-2 border-t border-white/10 py-7 transition sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:gap-6">
                <span className="font-mono text-xs tabular-nums text-white/45">
                  {new Date(`${p.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </span>
                <span className="min-w-0">
                  <span className="block text-2xl font-semibold leading-snug tracking-tight transition group-hover:translate-x-2 group-hover:text-[#0E5A52] sm:text-3xl">{p.title}</span>
                  <span className="mt-1.5 block max-w-2xl text-[15px] leading-[1.6] text-white/55">{p.description}</span>
                </span>
                <span className="flex items-center gap-3 font-mono text-[11px] text-white/45">
                  {p.tags.join(" · ")} · {readingMinutes(p)} min
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-white/20 transition group-hover:rotate-45 group-hover:border-[#0E5A52] group-hover:text-[#0E5A52]"><ArrowUpRight size={16} aria-hidden /></span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
        <Reveal><Link href="/writing" className="mt-2 inline-flex items-center gap-2 font-medium text-[#0E5A52] hover:underline hover:underline-offset-4">All Field Notes <ArrowUpRight size={15} aria-hidden /></Link></Reveal>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-10">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0E5A52]">04 — Journey</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Experience &amp; <span className="font-display font-normal italic">education</span></h2>
        </Reveal>
        <div className="relative mt-12 border-l border-white/12 pl-8 sm:ml-4">
          {[...experience.map((e) => ({ year: e.year, title: `${e.role} — ${e.org}`, period: e.period, body: e.points[0] })),
            { year: profile.education.period, title: profile.education.degree, period: profile.education.school, body: `Certifications: ${profile.certifications.join(" · ")}. Languages: ${profile.languages.join(", ")}.` },
          ].map((e, i) => (
            <Reveal key={e.title} delay={i * 0.06} className="relative pb-12 last:pb-2">
              <span aria-hidden className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#0E5A52] shadow-[0_0_18px_rgba(23,128,111,0.8)]" />
              <p className="font-mono text-xs tabular-nums text-white/45">{e.year} · {e.period}</p>
              <h3 className="mt-1.5 text-2xl font-semibold tracking-tight">{e.title}</h3>
              <p className="mt-1.5 max-w-2xl leading-[1.65] text-white/60">{e.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BIG CTA FOOTER */}
      <footer id="contact" className="relative overflow-hidden border-t border-white/10 px-5 pb-14 pt-24 sm:px-10">
        <div aria-hidden className="absolute left-1/2 top-0 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-[#0E5A52]/[0.08] blur-[130px]" />
        <div className="relative mx-auto max-w-6xl text-center">
          <Reveal>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-white/50">Immediately available · {profile.openTo}</p>
            <a href={`mailto:${profile.email}`} className="mt-6 block text-[13vw] font-bold uppercase leading-[0.9] tracking-[-0.02em] transition hover:text-[#0E5A52] lg:text-[150px]">
              Let&apos;s Talk<span className="text-[#0E5A52]">↗</span>
            </a>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Magnetic>
                <button onClick={copyEmail} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-black"><Mail size={16} aria-hidden /> {profile.email}</button>
              </Magnetic>
              <Magnetic>
                <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-medium hover:border-[#0E5A52] hover:text-[#0E5A52]"><Download size={16} aria-hidden /> Download PDF</a>
              </Magnetic>
              <Magnetic>
                <Link href="/resume" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-medium hover:border-[#0E5A52] hover:text-[#0E5A52]">View Resume</Link>
              </Magnetic>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-white/60">
              <a href={profile.links.github} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#0E5A52]"><Github size={17} aria-hidden /> GitHub</a>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-[#0E5A52]"><Linkedin size={17} aria-hidden /> LinkedIn</a>
              <a href={`tel:${profile.phone.replace(/\s/g, "")}`} className="hover:text-[#0E5A52]">{profile.phone}</a>
            </div>
            <p className="mt-14 flex flex-wrap justify-between gap-2 border-t border-white/10 pt-6 font-mono text-[11px] tabular-nums text-white/40">
              <span>© {new Date().getFullYear()} {profile.name}</span>
              <span>Bengaluru, Karnataka, India · Press ⌘K anywhere</span>
            </p>
          </Reveal>
        </div>
      </footer>
    </div>
  );
}
