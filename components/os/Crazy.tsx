"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { Bot, Calculator, Download, FolderOpen, Monitor, NotebookPen, Paintbrush, Play, RotateCcw, ShieldCheck, ShieldX, TerminalSquare, Bomb, Volume2, VolumeX, X } from "lucide-react";
import { PaintApp, MinesweeperApp, CalculatorApp, NotesApp } from "./MiniApps";
import { profile, projects, type Project } from "@/data/portfolio";

/* ================= 1. WebGL fluid shader hero ================= */
export function FluidShader() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current; if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true });
    if (!gl) return; // static gradient fallback sits behind
    const vs = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;
    const fs = `
      precision mediump float;
      uniform vec2 u_res; uniform vec2 u_mouse; uniform float u_time;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
      float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
      void main(){
        vec2 uv = gl_FragCoord.xy / u_res;
        vec2 p = uv; p.x *= u_res.x/u_res.y;
        vec2 m = u_mouse; m.x *= u_res.x/u_res.y;
        float d = length(p-m);
        float t = u_time*0.045;
        vec2 warp = vec2(fbm(p*2.2+t), fbm(p*2.2-t+5.2));
        float n = fbm(p*2.6 + warp*1.9 + vec2(0., -t*1.4));
        float glow = smoothstep(0.85, 0.0, d) * 0.55;
        vec3 base = vec3(0.027,0.20,0.184);
        vec3 lime = vec3(0.09,0.50,0.44);
        vec3 ember = vec3(0.97,0.94,0.86);
        vec3 col = base + lime * pow(n,3.2) * 0.34 + ember * pow(fbm(p*3.1-warp+t),4.0) * 0.20;
        col += lime * glow * (0.25 + 0.75*n);
        float vig = smoothstep(1.25, 0.35, length(uv-0.5));
        gl_FragColor = vec4(col*vig, 1.0);
      }`;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const mouse = { x: 0.7, y: 0.65 };
    let target = { ...mouse }, raf = 0, visible = true;
    const resize = () => {
      const scale = 0.55; // render below native res: fluid looks soft, GPU stays cool
      canvas.width = Math.max(2, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(2, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const start = performance.now();
    const draw = (now: number) => {
      if (visible) {
        mouse.x += (target.x - mouse.x) * 0.045;
        mouse.y += (target.y - mouse.y) * 0.045;
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uTime, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      raf = requestAnimationFrame(draw);
    };
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      target = { x: (e.clientX - r.left) / Math.max(1, r.width), y: 1 - (e.clientY - r.top) / Math.max(1, r.height) };
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(canvas);
    resize(); raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [reduce]);
  return (
    <>
      <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(90% 90% at 75% 20%, #07332F 0%, #07332F 55%), radial-gradient(70% 70% at 10% 90%, #07332F 0%, transparent 60%)" }} />
      <canvas ref={ref} aria-hidden data-testid="fluid-shader" className="absolute inset-0 h-full w-full opacity-90" />
    </>
  );
}

/* ================= scroll-velocity skew ================= */
export function Skew({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const vel = useVelocity(scrollY);
  const smooth = useSpring(vel, { stiffness: 120, damping: 30, mass: 0.4 });
  const skewY = useTransform(smooth, [-1800, 0, 1800], reduce ? [0, 0, 0] : [-3.2, 0, 3.2]);
  return <motion.div className={className} style={{ skewY, transformOrigin: "left center" }}>{children}</motion.div>;
}

/* ================= text scramble decode ================= */
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#<>/_=+*";
export function Scramble({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState(text);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const el = ref.current; if (!el) return;
    let raf = 0, started = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return; started = true; io.disconnect();
      const t0 = performance.now(), dur = 900;
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const settled = Math.floor(p * text.length);
        setOut(text.split("").map((c, i) => (i < settled || c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
        if (p < 1) raf = requestAnimationFrame(tick); else setOut(text);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [text, reduce]);
  return <span ref={ref} className={className} aria-label={text}>{out}</span>;
}

/* ================= 3D holographic tilt ================= */
export function TiltCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const reduce = useReducedMotion();
  return (
    <div ref={ref} className={className} style={{ perspective: 1100 }}>
      <div
        className="relative h-full transition-transform duration-200 ease-out will-change-transform"
        style={style}
        onMouseMove={(e) => {
          if (reduce || !ref.current) return;
          const r = ref.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          setStyle({
            transform: `rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateZ(0)`,
            ["--hx" as string]: `${px * 100}%`, ["--hy" as string]: `${py * 100}%`,
          });
        }}
        onMouseLeave={() => setStyle({ transform: "rotateX(0deg) rotateY(0deg)" })}
      >
        {children}
        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 transition-opacity duration-300 hover:opacity-100"
          style={{ background: "radial-gradient(420px circle at var(--hx,50%) var(--hy,50%), rgba(14,90,82,0.16), transparent 55%), linear-gradient(115deg, transparent 30%, rgba(247,239,220,0.09) 48%, transparent 62%)", mixBlendMode: "screen" }} />
      </div>
    </div>
  );
}

/* ================= 4. Live Agent Trace simulator ================= */
const TRACE: { stage: string; lines: string[] }[] = [
  { stage: "Router", lines: ["router.classify(intent) → \"order food, jain, no peanuts\"", "route → twiggy-genie agent · session stateless"] },
  { stage: "Research", lines: ["tool search_restaurants(cuisine, diet=jain) → 14 candidates", "tool get_menu(restaurant_id) → dishes + allergen columns"] },
  { stage: "Code", lines: ["tool add_to_cart(dish_id) · cart_version 3 → 4", "tool view_cart() → total ₹2,450"] },
  { stage: "Guardrails", lines: ["SQL predicate: allergen_peanut IS NOT NULL AND allergen_peanut = false → PASS", "diet hierarchy: jain ⊆ veg enforced in WHERE → PASS", "restaurant.open = true → PASS · amount ₹2,450 > ₹2,000 → second confirmation required"] },
  { stage: "Response", lines: ["tool preview_order() → confirmation_id issued (single-use)", "awaiting explicit confirm → tool place_order(confirmation_id, cart_version=4)", "✓ order placed · track_order() streaming over SSE"] },
];
export function AgentTrace() {
  const [stage, setStage] = useState(-1);
  const [logs, setLogs] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reduce = useReducedMotion();
  const run = useCallback(() => {
    timers.current.forEach(clearTimeout); timers.current = [];
    setLogs([]); setStage(-1); setRunning(true);
    const flat: { stage: number; line: string }[] = [];
    TRACE.forEach((s, si) => s.lines.forEach((line) => flat.push({ stage: si, line })));
    if (reduce) {
      setLogs(flat.map((f) => f.line)); setStage(TRACE.length - 1); setRunning(false); return;
    }
    flat.forEach((f, i) => {
      timers.current.push(setTimeout(() => {
        setStage(f.stage);
        setLogs((l) => [...l, f.line]);
        if (i === flat.length - 1) setRunning(false);
      }, 350 + i * 520));
    });
  }, [reduce]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (
    <div className="overflow-hidden rounded-[26px] border border-white/10 bg-black/60 backdrop-blur" data-testid="agent-trace">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/55">Live Agent Trace <span className="text-[#0E5A52]">· simulation</span></p>
        <span className="font-mono text-[10px] text-white/35">verified Twiggy tools &amp; rules — not a live API call</span>
        <button onClick={run} disabled={running} data-testid="trace-run"
          className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-5 py-2 text-sm font-semibold text-black transition hover:scale-[1.04] active:scale-95 disabled:opacity-50">
          {stage >= 0 && !running ? <RotateCcw size={14} aria-hidden /> : <Play size={14} aria-hidden />}
          {running ? "Running…" : stage >= 0 ? "Run again" : "Run trace"}
        </button>
      </div>
      <ol className="flex flex-wrap items-center gap-y-2 px-5 pt-5" aria-label="Pipeline stages">
        {TRACE.map((s, i) => (
          <li key={s.stage} className="flex items-center">
            <span data-testid={`trace-stage-${s.stage.toLowerCase()}`}
              className={`rounded-full border px-3.5 py-1.5 font-mono text-[12px] transition-all duration-300 ${i === stage && running ? "border-[#0E5A52] bg-[#E9A319] font-bold text-black shadow-[0_0_24px_rgba(14,90,82,0.45)]" : i <= stage ? "border-[#0E5A52]/60 text-[#0E5A52]" : "border-white/15 text-white/45"}`}>
              {i < stage || (i === stage && !running && stage >= 0) ? "✓ " : ""}{s.stage}
            </span>
            {i < TRACE.length - 1 && <span aria-hidden className={`mx-1.5 h-px w-4 sm:w-7 ${i < stage ? "bg-[#0E5A52]" : "bg-white/15"}`} />}
          </li>
        ))}
      </ol>
      <div className="h-[218px] overflow-y-auto px-5 py-4 font-mono text-[12.5px] leading-[1.85] text-[#17806F]" data-testid="trace-log" aria-live="polite">
        {logs.length === 0 && <p className="text-white/35">▸ press Run — Router → Research → Code → Guardrails → Response</p>}
        {logs.map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="whitespace-pre-wrap break-words">
            <span className="text-white/30">{String(i + 1).padStart(2, "0")}</span> {l}
          </motion.p>
        ))}
        {running && <p className="animate-pulse text-[#0E5A52]">▍</p>}
      </div>
    </div>
  );
}

/* ================= 7. Guardrail Playground ================= */
export function GuardrailPlayground() {
  const [allergenUnknown, setAllergenUnknown] = useState(true);
  const [jain, setJain] = useState(true);
  const [closed, setClosed] = useState(false);
  const [bigAmount, setBigAmount] = useState(true);
  const [reused, setReused] = useState(false);
  const blocks: string[] = [];
  if (allergenUnknown) blocks.push("allergen data is NULL → excluded (never assumed safe)");
  if (closed) blocks.push("restaurant is closed → blocked server-side");
  if (reused) blocks.push("confirmation_id already consumed → single-use lock rejects replay");
  const allowed = blocks.length === 0;
  const toggles: { label: string; hint: string; value: boolean; set: (v: boolean) => void; id: string }[] = [
    { label: "Allergen data unknown (NULL)", hint: "dish has no peanut-allergen record", value: allergenUnknown, set: setAllergenUnknown, id: "allergen" },
    { label: "Diet = Jain", hint: "hierarchy veg / jain / eggetarian / nonveg", value: jain, set: setJain, id: "diet" },
    { label: "Restaurant closed", hint: "kitchen shut for the night", value: closed, set: setClosed, id: "closed" },
    { label: "Cart total ₹2,450 (> ₹2,000)", hint: "needs a second explicit confirmation", value: bigAmount, set: setBigAmount, id: "amount" },
    { label: "Replay confirmation_id", hint: "same confirmation sent twice", value: reused, set: setReused, id: "replay" },
  ];
  const sql = [
    "SELECT dish FROM menu",
    "WHERE restaurant.open = true",
    allergenUnknown
      ? "  AND allergen_peanut IS NOT NULL  -- NULL ⇒ excluded"
      : "  AND allergen_peanut = false      -- verified safe",
    jain ? "  AND diet_level <= 'jain'         -- hierarchy in SQL" : "  AND diet_level <= 'nonveg'",
    bigAmount ? "-- total ₹2,450 > ₹2,000 ⇒ confirm twice" : "-- total under ₹2,000 ⇒ confirm once",
    reused ? "-- confirmation_id consumed ⇒ REJECT" : "-- confirmation_id single-use + cart_version lock",
  ].join("\n");
  return (
    <div className="overflow-hidden rounded-[26px] border border-white/10 bg-white/[0.03] backdrop-blur" data-testid="guardrail-playground">
      <div className="border-b border-white/10 px-5 py-4">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-white/55">Guardrail Playground <span className="text-[#0E5A52]">· fail-closed, live</span></p>
        <p className="mt-1 text-[13px] text-white/45">Flip the scenario. The predicate — not the prompt — decides. Educational model of Twiggy Genie&apos;s verified rules.</p>
      </div>
      <div className="grid gap-0 lg:grid-cols-2">
        <div className="space-y-2.5 px-5 py-5">
          {toggles.map((t) => (
            <button key={t.id} role="switch" aria-checked={t.value} data-testid={`guard-toggle-${t.id}`}
              onClick={() => t.set(!t.value)}
              className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${t.value ? "border-[#0E5A52]/60 bg-[#0E5A52]/[0.06]" : "border-white/10 hover:border-white/25"}`}>
              <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full transition ${t.value ? "bg-[#0E5A52]" : "bg-white/15"}`}>
                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-black transition-all ${t.value ? "left-[22px]" : "left-0.5 bg-white/70"}`} />
              </span>
              <span className="min-w-0">
                <span className="block text-[14.5px] font-medium leading-snug">{t.label}</span>
                <span className="block text-[12.5px] text-white/45">{t.hint}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="border-t border-white/10 px-5 py-5 lg:border-l lg:border-t-0">
          <pre className="overflow-x-auto rounded-2xl bg-black/70 p-4 font-mono text-[12px] leading-[1.8] text-[#17806F]" data-testid="guard-sql">{sql}</pre>
          <div data-testid="guard-verdict" aria-live="polite"
            className={`mt-4 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${allowed ? "border-[#17806F]/50 bg-[#17806F]/[0.07]" : "border-[#0E5A52]/50 bg-[#0E5A52]/[0.07]"}`}>
            {allowed ? <ShieldCheck className="mt-0.5 shrink-0 text-[#17806F]" size={20} aria-hidden /> : <ShieldX className="mt-0.5 shrink-0 text-[#0E5A52]" size={20} aria-hidden />}
            <div className="text-[14px] leading-relaxed">
              {allowed ? (
                <p><strong className="text-[#17806F]">ALLOWED</strong> — every predicate passes.{bigAmount ? " Amount > ₹2,000, so the user must confirm a second time before place_order." : " One explicit confirmation, then place_order."}</p>
              ) : (
                <>
                  <p><strong className="text-[#0E5A52]">BLOCKED — fail-closed.</strong> The model cannot talk its way past:</p>
                  <ul className="mt-1 list-inside list-disc text-white/70">{blocks.map((b) => <li key={b}>{b}</li>)}</ul>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 6. Horizontal scroll showcase ================= */
export function HorizontalShowcase({ openProject }: { openProject: (p: Project) => void }) {
  const wrapRef = useRef<HTMLElement>(null);
  const [desktop, setDesktop] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setDesktop(mq.matches && !reduce);
    set(); mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [reduce]);
  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["1%", "-72%"]);
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const cards = projects;
  return (
    <section ref={wrapRef} aria-label="Flagship showcase" className={desktop ? "relative h-[340vh]" : "relative py-16"}>
      <div className={desktop ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden" : ""}>
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#0E5A52]">Scroll — the flagship reel</p>
          <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-7xl"><Scramble text="SIDEWAYS" /> <span className="font-display font-normal italic text-[#0E5A52]">through production</span></h2>
          {desktop && (
            <div className="mt-6 h-px w-full bg-white/10" aria-hidden>
              <motion.div className="h-px origin-left bg-[#0E5A52]" style={{ scaleX: progress }} />
            </div>
          )}
        </div>
        <div className={desktop ? "mt-10 overflow-hidden" : "mt-10 overflow-x-auto pb-4"}>
          <motion.div style={desktop ? { x } : undefined} data-testid="hscroll-track"
            className="flex w-max gap-6 px-5 sm:px-10">
            {cards.map((p, i) => (
              <article key={p.id} className="group relative w-[82vw] shrink-0 overflow-hidden rounded-[28px] border border-white/12 bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-8 backdrop-blur sm:w-[520px]">
                <p aria-hidden className="absolute -right-2 top-2 select-none text-[150px] font-bold leading-none text-white/[0.05]">{String(i + 1).padStart(2, "0")}</p>
                <p className="relative flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55">
                  {p.live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#17806F]" aria-hidden />}{p.badge}
                </p>
                <h3 className="relative mt-16 text-4xl font-bold tracking-tight sm:text-5xl">{p.name}</h3>
                <p className="relative mt-4 max-w-md leading-[1.65] text-white/65">{p.summary}</p>
                <p className="relative mt-4 font-mono text-[11px] text-white/40">{p.stack.slice(0, 5).join(" · ")}</p>
                <button onClick={() => openProject(p)} data-testid={`hscroll-open-${p.id}`}
                  className="relative mt-8 rounded-full bg-[#E9A319] px-5 py-2.5 text-sm font-semibold text-black transition hover:scale-[1.04] active:scale-95">
                  Open case study
                </button>
              </article>
            ))}
            <article className="flex w-[82vw] shrink-0 flex-col justify-center rounded-[28px] border border-dashed border-[#0E5A52]/40 p-8 sm:w-[420px]">
              <p className="font-display text-4xl italic leading-tight">More builds in the universe ↓</p>
              <a href="#universe" className="mt-6 w-max rounded-full border border-[#0E5A52] px-5 py-2.5 text-sm font-medium text-[#0E5A52] transition hover:bg-[#E9A319] hover:text-black">Enter the universe</a>
            </article>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ================= 2+5. Desktop mode, cursor trail, easter egg, sound ================= */
type WinId = "agent" | "terminal" | "projects" | "resume" | "paint" | "mines" | "calc" | "notes";
type WinState = { x: number; y: number; z: number; open: boolean; min: boolean };
const WIN_META: Record<WinId, { title: string; icon: typeof Bot; w: number }> = {
  agent: { title: "farhan.agent", icon: Bot, w: 400 },
  terminal: { title: "terminal — zsh", icon: TerminalSquare, w: 460 },
  projects: { title: "projects — finder", icon: FolderOpen, w: 420 },
  resume: { title: "resume.pdf", icon: Download, w: 440 },
  paint: { title: "paint — farhan.os", icon: Paintbrush, w: 520 },
  mines: { title: "minesweeper", icon: Bomb, w: 420 },
  calc: { title: "calculator", icon: Calculator, w: 340 },
  notes: { title: "notes — local", icon: NotebookPen, w: 440 },
};

function DesktopMode({ onClose, openProject }: { onClose: () => void; openProject: (p: Project) => void }) {
  const [wins, setWins] = useState<Record<WinId, WinState>>({
    agent: { x: 40, y: 70, z: 4, open: true, min: false },
    terminal: { x: 480, y: 120, z: 3, open: true, min: false },
    projects: { x: 240, y: 300, z: 2, open: true, min: false },
    resume: { x: 700, y: 260, z: 1, open: false, min: false },
    paint: { x: 120, y: 90, z: 1, open: false, min: false },
    mines: { x: 560, y: 80, z: 1, open: false, min: false },
    calc: { x: 820, y: 120, z: 1, open: false, min: false },
    notes: { x: 380, y: 200, z: 1, open: false, min: false },
  });
  const zTop = useRef(4);
  const [answer, setAnswer] = useState("Ask me — I retrieve from Farhan's verified data.");
  const [termLines, setTermLines] = useState<string[]>(["farhan.os desktop — type 'help'"]);
  const [termIn, setTermIn] = useState("");
  const focus = (id: WinId) => setWins((w) => ({ ...w, [id]: { ...w[id], z: ++zTop.current, min: false, open: true } }));
  const patch = (id: WinId, p: Partial<WinState>) => setWins((w) => ({ ...w, [id]: { ...w[id], ...p } }));

  const drag = (id: WinId) => (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    focus(id);
    const startX = e.clientX - wins[id].x, startY = e.clientY - wins[id].y;
    const move = (ev: PointerEvent) => {
      patch(id, {
        x: Math.min(Math.max(0, ev.clientX - startX), window.innerWidth - 120),
        y: Math.min(Math.max(0, ev.clientY - startY), window.innerHeight - 90),
      });
    };
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  const body = (id: WinId) => {
    if (id === "agent") return (
      <div className="p-4">
        <p className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] leading-[1.65] text-white/85" data-testid="desktop-agent-answer">{answer}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            ["Why hire Farhan?", "Two live products (Twiggy Genie 91/91 tests, ClipForge v0.1), NIT Calicut research at +22%, 13+ projects, NVIDIA/IBM/AWS/Oracle certs. Immediately available in Bengaluru."],
            ["Flagships", "Twiggy Genie (live MCP agent) · ClipForge AI (Live · v0.1) · Seismic TFT (+22%) · AgentOS · PaceCheck."],
            ["Contact", `${profile.email} · ${profile.phone} · GitHub @FarhanAkhtar4`],
          ].map(([q, a]) => (
            <button key={q} onClick={() => setAnswer(a)} className="rounded-full border border-[#0E5A52]/50 px-3 py-1.5 text-[12.5px] text-[#0E5A52] transition hover:bg-[#E9A319] hover:text-black">{q}</button>
          ))}
        </div>
      </div>
    );
    if (id === "terminal") return (
      <div className="p-4 font-mono text-[13px] leading-[1.8] text-[#17806F]">
        {termLines.map((l, i) => <p key={i} className="whitespace-pre-wrap break-words">{l}</p>)}
        <form className="flex items-center gap-2" onSubmit={(e) => {
          e.preventDefault();
          const cmd = termIn.trim().toLowerCase();
          const out = cmd === "help" ? "whoami · projects · contact · clear"
            : cmd === "whoami" ? "Farhan Akhtar Makandar — ML Systems Engineer"
            : cmd === "projects" ? "Twiggy [LIVE] · ClipForge [v0.1] · Seismic TFT · AgentOS · PaceCheck + 9 more"
            : cmd === "contact" ? profile.email : cmd === "clear" ? "" : `unknown: ${cmd}`;
          setTermLines((t) => (cmd === "clear" ? [] : [...t, `$ ${termIn}`, out]));
          setTermIn("");
        }}>
          <span className="text-[#0E5A52]">farhan@os:~$</span>
          <input value={termIn} onChange={(e) => setTermIn(e.target.value)} data-testid="desktop-terminal-input" aria-label="Desktop terminal command"
            className="min-w-0 flex-1 bg-transparent text-white placeholder:text-white/25 focus:outline-none" placeholder="help" autoComplete="off" spellCheck={false} />
        </form>
      </div>
    );
    if (id === "projects") return (
      <ul className="divide-y divide-white/[0.07]">
        {projects.map((p) => (
          <li key={p.id}>
            <button onClick={() => { onClose(); openProject(p); }} data-testid={`desktop-project-${p.id}`}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/[0.05]">
              <FolderOpen size={17} className="shrink-0 text-[#0E5A52]" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="block truncate text-[12.5px] text-white/45">{p.summary}</span>
              </span>
              <span className="shrink-0 font-mono text-[10.5px] uppercase text-white/45">{p.badge}</span>
            </button>
          </li>
        ))}
      </ul>
    );
    if (id === "paint") return <PaintApp />;
    if (id === "mines") return <MinesweeperApp />;
    if (id === "calc") return <CalculatorApp />;
    if (id === "notes") return <NotesApp />;
    return (
      <div className="p-4">
        <iframe src={profile.resumePath} title="Farhan Akhtar Makandar resume PDF" className="h-[300px] w-full rounded-xl border border-white/10 bg-white" />
        <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-5 py-2.5 text-sm font-semibold text-black">
          <Download size={15} aria-hidden /> Download PDF
        </a>
      </div>
    );
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] overflow-hidden" data-testid="desktop-mode" role="dialog" aria-modal="true" aria-label="FARHAN.OS desktop mode"
      style={{ background: "radial-gradient(100% 100% at 80% 0%, #07332F 0%, #07332F 55%), radial-gradient(80% 80% at 0% 100%, #07332F 0%, transparent 55%)" }}>
      <div className="flex items-center gap-3 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/60">
        <span className="font-bold text-white">farhan.os</span><span>Desktop Mode</span>
        <span className="hidden sm:inline text-white/35">drag windows · Paint · Minesweeper · Calculator · Notes in dock · esc exits</span>
        <button onClick={onClose} data-testid="desktop-exit" className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-1.5 text-white transition hover:border-[#0E5A52] hover:text-[#0E5A52]">
          <X size={13} aria-hidden /> Exit desktop
        </button>
      </div>
      {(Object.keys(WIN_META) as WinId[]).map((id) => {
        const w = wins[id], meta = WIN_META[id];
        if (!w.open || w.min) return null;
        return (
          <motion.section key={id} data-testid={`desktop-window-${id}`} aria-label={meta.title}
            initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="absolute overflow-auto rounded-2xl border border-white/15 bg-[#07332F]/92 shadow-[0_30px_80px_rgba(7,51,47,0.6)] backdrop-blur-xl"
            style={{ left: Math.min(w.x, typeof window !== "undefined" ? Math.max(0, window.innerWidth - 340) : w.x), top: w.y, zIndex: w.z, width: `min(${meta.w}px, calc(100vw - 24px))`, maxHeight: "calc(100vh - 150px)", resize: "both" }}
            onPointerDown={() => focus(id)}>
            <div onPointerDown={drag(id)} data-testid={`desktop-titlebar-${id}`}
              className="sticky top-0 flex cursor-grab items-center gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-2.5 backdrop-blur active:cursor-grabbing">
              <button aria-label={`Close ${meta.title}`} data-testid={`desktop-close-${id}`} onClick={() => patch(id, { open: false })} className="h-3 w-3 rounded-full bg-[#17806F] transition hover:scale-125" />
              <button aria-label={`Minimize ${meta.title}`} data-testid={`desktop-min-${id}`} onClick={() => patch(id, { min: true })} className="h-3 w-3 rounded-full bg-[#0E5A52] transition hover:scale-125" />
              <span aria-hidden className="h-3 w-3 rounded-full bg-[#17806F]" />
              <span className="ml-2 truncate font-mono text-[11.5px] text-white/60">{meta.title}</span>
            </div>
            {body(id)}
          </motion.section>
        );
      })}
      {/* taskbar / dock */}
      <nav aria-label="Desktop dock" className="absolute bottom-4 left-1/2 z-[95] flex max-w-[calc(100vw-16px)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-white/15 bg-black/60 p-2 backdrop-blur-xl">
        {(Object.keys(WIN_META) as WinId[]).map((id) => {
          const meta = WIN_META[id], w = wins[id];
          return (
            <button key={id} onClick={() => focus(id)} data-testid={`desktop-dock-${id}`} aria-label={`Open ${meta.title}`}
              className="relative grid h-11 w-11 place-items-center rounded-full text-white/75 transition hover:-translate-y-1 hover:bg-white/10 hover:text-[#0E5A52]">
              <meta.icon size={19} aria-hidden />
              {w.open && <span aria-hidden className={`absolute -bottom-0.5 h-1 w-1 rounded-full ${w.min ? "bg-[#0E5A52]" : "bg-[#0E5A52]"}`} />}
            </button>
          );
        })}
      </nav>
    </motion.div>
  );
}

export function CrazyFX({ openProject }: { openProject: (p: Project) => void }) {
  const [desktop, setDesktop] = useState(false);
  const [sound, setSound] = useState(false);
  const [egg, setEgg] = useState(0);
  const reduce = useReducedMotion();
  const audioRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(false);
  soundRef.current = sound;

  /* subtle WebAudio blips, off by default */
  useEffect(() => {
    if (!sound) return;
    const blip = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("a,button")) return;
      try {
        audioRef.current ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const ctx = audioRef.current, osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = "sine"; osc.frequency.value = 660 + Math.random() * 220;
        gain.gain.setValueAtTime(0.035, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
        osc.connect(gain).connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.13);
      } catch { /* audio unavailable */ }
    };
    document.addEventListener("click", blip);
    return () => document.removeEventListener("click", blip);
  }, [sound]);

  /* cursor trail particles */
  const trailRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const canvas = trailRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let raf = 0;
    type P = { x: number; y: number; vx: number; vy: number; life: number };
    const parts: P[] = [];
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    const move = (e: MouseEvent) => {
      for (let i = 0; i < 2; i++) parts.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 1.1, vy: (Math.random() - 0.5) * 1.1 - 0.35, life: 1 });
      if (parts.length > 130) parts.splice(0, parts.length - 130);
    };
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.x += p.vx; p.y += p.vy; p.life -= 0.022;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.1 * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247,239,220,${0.55 * p.life})`; ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    resize(); loop();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("mousemove", move); };
  }, [reduce]);

  /* easter egg: type "farhan" or Konami code */
  useEffect(() => {
    let typed = "";
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let kIdx = 0;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      typed = (typed + e.key.toLowerCase()).slice(-6);
      kIdx = e.key === konami[kIdx] ? kIdx + 1 : e.key === konami[0] ? 1 : 0;
      if (typed === "farhan" || kIdx === konami.length) { setEgg((v) => v + 1); typed = ""; kIdx = 0; }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <canvas ref={trailRef} aria-hidden className="pointer-events-none fixed inset-0 z-[94]" />
      <AnimatePresence>{egg > 0 && <MatrixBurst key={egg} onDone={() => setEgg(0)} />}</AnimatePresence>
      <AnimatePresence>{desktop && <DesktopMode onClose={() => setDesktop(false)} openProject={openProject} />}</AnimatePresence>
      <div className="no-print fixed bottom-4 left-4 z-[70] flex items-center gap-2">
        <button onClick={() => setDesktop(true)} data-testid="desktop-mode-open"
          className="inline-flex items-center gap-2 rounded-full border border-[#0E5A52]/60 bg-black/70 px-4 py-2.5 text-[13px] font-semibold text-[#0E5A52] shadow-[0_10px_36px_rgba(7,51,47,0.5)] backdrop-blur-xl transition hover:bg-[#E9A319] hover:text-black">
          <Monitor size={15} aria-hidden /> Desktop Mode
        </button>
        <button onClick={() => setSound((s) => !s)} data-testid="sound-toggle" aria-pressed={sound} aria-label="Toggle UI sounds"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/70 text-white/75 backdrop-blur-xl transition hover:border-[#0E5A52] hover:text-[#0E5A52]">
          {sound ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
        </button>
        <span className="hidden font-mono text-[10.5px] text-white/35 md:inline">psst — type “farhan”</span>
      </div>
    </>
  );
}

function MatrixBurst({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    const cols = Math.floor(canvas.width / 18);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = "FARHANOS01<>[]{}#$*+=ﾊﾐﾋｰｳｼﾅﾓﾆｻﾜﾂｵﾘ";
    let raf = 0; const t0 = performance.now();
    const loop = (now: number) => {
      const fade = Math.max(0, 1 - (now - t0) / 3400);
      ctx.fillStyle = "rgba(7,51,47,0.16)"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = "16px monospace";
      for (let i = 0; i < cols; i++) {
        const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
        ctx.fillStyle = `rgba(247,239,220,${0.9 * fade})`;
        ctx.fillText(ch, i * 18, drops[i] * 18);
        if (drops[i] * 18 > canvas.height && Math.random() > 0.976) drops[i] = 0;
        drops[i] += 0.65;
      }
      if (now - t0 < 3600) raf = requestAnimationFrame(loop); else onDone();
    };
    raf = requestAnimationFrame(loop);
    const t = setTimeout(onDone, 3800);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [onDone]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[97] bg-black/55" data-testid="easter-egg" aria-hidden>
      <canvas ref={ref} className="h-full w-full" />
      <p className="absolute inset-0 flex items-center justify-center px-6 text-center font-display text-4xl italic text-[#0E5A52] drop-shadow-[0_0_30px_rgba(14,90,82,0.6)] sm:text-6xl">
        you found farhan.os root access
      </p>
    </motion.div>
  );
}
