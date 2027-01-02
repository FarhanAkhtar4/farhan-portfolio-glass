"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Play, Pause, RotateCcw, SkipForward, X, Globe2, Brain, Database, Building2, TrendingUp, Hourglass, Accessibility, Languages, Volume2, Download, Trash2 } from "lucide-react";

const card = "rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7";
const kicker = "font-mono text-[11px] uppercase tracking-[0.2em] text-[#0E5A52]";
const btn = "inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-4 py-2 text-sm font-semibold text-black transition hover:scale-[1.03] active:scale-95 disabled:opacity-50";
const ghost = "inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white/80 transition hover:border-[#0E5A52] hover:text-[#0E5A52] disabled:opacity-50";
const input = "w-full rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#0E5A52] focus:outline-none";
function Head({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return <div><p className={`${kicker} flex items-center gap-2`}>{icon}{title}</p><p className="mt-2 text-sm leading-relaxed text-white/60">{sub}</p></div>;
}

/* ============ 1. Cinematic intro film ============ */
const CHAPTERS = [
  { t: "CHAPTER 01 — BENGALURU", h: "An engineer who ships.", b: "Farhan Akhtar Makandar · AI/ML & Python Software Engineer · immediately available." },
  { t: "CHAPTER 02 — THE AGENT", h: "Twiggy Genie goes live.", b: "Fail-closed SQL guardrails · 8 MCP tools · 91/91 pytest · AccioJob India AI Open R2." },
  { t: "CHAPTER 03 — THE STUDIO", h: "ClipForge cuts the video.", b: "Hybrid cloud-local pipeline · 9:16 captioned shorts · Live v0.1 on free-tier Render." },
  { t: "CHAPTER 04 — THE RESEARCH", h: "22% over XGBoost.", b: "Seismic time-series at NIT Calicut · 16,694 records · Temporal Fusion Transformers." },
  { t: "CHAPTER 05 — YOUR MOVE", h: "Interrogate the OS.", b: "Ask the agent. Fight the boss. Bend reality. Then let's talk." },
];
export function CinematicIntro() {
  const [open, setOpen] = useState(false); const [ch, setCh] = useState(0); const [playing, setPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null); const reduce = useReducedMotion();
  useEffect(() => {
    if (!open || !playing) return;
    const t = setTimeout(() => { if (ch < CHAPTERS.length - 1) setCh(ch + 1); else setOpen(false); }, 3400);
    return () => clearTimeout(t);
  }, [open, playing, ch]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); if (e.key === "ArrowRight") setCh((c) => Math.min(CHAPTERS.length - 1, c + 1)); };
    document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (!open || reduce) return;
    const cv = canvasRef.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0; const stars = Array.from({ length: 160 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() * 0.9 + 0.1 }));
    const draw = (now: number) => {
      const w = cv.width = cv.clientWidth; const h = cv.height = cv.clientHeight;
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
      g.addColorStop(0, "#07332F"); g.addColorStop(0.55, "#07332F"); g.addColorStop(1, "#07332F");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (const s of stars) {
        const x = ((s.x + now / 90000 * s.z) % 1) * w; const y = s.y * h;
        ctx.beginPath(); ctx.arc(x, y, s.z * 1.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247,239,220,${0.25 + s.z * 0.6})`; ctx.fill();
      }
      // horizon ring
      ctx.beginPath(); ctx.ellipse(w / 2, h * 0.82, w * 0.42, h * 0.1, 0, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(14,90,82,0.35)"; ctx.lineWidth = 1.5; ctx.stroke();
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [open, reduce]);
  return (
    <div className={`${card} relative overflow-hidden xl:col-span-2`} data-testid="cinematic">
      <Head icon={<Play size={14} aria-hidden />} title="Cinematic Intro Film" sub="A 17-second canvas film in five chapters. No video file — rendered live, skippable, keyboard friendly (→ next, Esc exit)." />
      <button className={`${btn} mt-5`} data-testid="cinematic-play" onClick={() => { setCh(0); setPlaying(true); setOpen(true); }}><Play size={15} aria-hidden /> Play the film</button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="cinematic-overlay"
            className="fixed inset-0 z-[97] bg-black" role="dialog" aria-modal="true" aria-label="Cinematic intro film">
            <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
            <div aria-hidden className="absolute inset-x-0 top-0 h-[7vh] bg-black" /><div aria-hidden className="absolute inset-x-0 bottom-0 h-[7vh] bg-black" />
            <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
              <AnimatePresence mode="wait">
                <motion.div key={ch} initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.7 }}>
                  <p className="font-mono text-xs uppercase tracking-[0.35em] text-[#0E5A52]">{CHAPTERS[ch].t}</p>
                  <h3 className="mt-4 text-5xl font-bold tracking-tight text-white sm:text-7xl">{CHAPTERS[ch].h}</h3>
                  <p className="mx-auto mt-4 max-w-xl text-white/70">{CHAPTERS[ch].b}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="absolute inset-x-0 bottom-[8vh] px-6">
              <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
                {CHAPTERS.map((c, i) => (
                  <button key={c.t} onClick={() => setCh(i)} aria-label={`Go to ${c.t}`} data-testid={`cinematic-ch-${i}`}
                    className={`h-1.5 rounded-full transition-all ${i === ch ? "w-14 bg-[#0E5A52]" : "w-7 bg-white/30 hover:bg-white/60"}`} />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-center gap-2.5">
                <button className={ghost} onClick={() => setPlaying(!playing)} data-testid="cinematic-pause" aria-label={playing ? "Pause film" : "Resume film"}>{playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}{playing ? "Pause" : "Resume"}</button>
                <button className={ghost} onClick={() => ch < CHAPTERS.length - 1 ? setCh(ch + 1) : setOpen(false)} data-testid="cinematic-next"><SkipForward size={15} aria-hidden /> Next</button>
                <button className={ghost} onClick={() => setOpen(false)} data-testid="cinematic-skip"><X size={15} aria-hidden /> Skip film</button>
              </div>
              <p className="mt-3 text-center font-mono text-[11px] tabular-nums text-white/45">Chapter {ch + 1} / {CHAPTERS.length}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============ 2. AI Avatar ============ */
const AVATAR_LINES: Record<string, string> = {
  creator: "Hey, I'm Farhan's avatar. Ask the agent anything — or scroll, there's a whole OS down there.",
  recruiter: "Recruiter mode: AI ML and Python engineer, Bengaluru, immediately available. Resume is one click away.",
  hacker: "Root access granted. Guardrails fail closed. Tests ninety-one of ninety-one. Welcome to the kernel.",
};
export function AiAvatar() {
  const [mode, setMode] = useState<keyof typeof AVATAR_LINES>("creator");
  const [speaking, setSpeaking] = useState(false); const [mouth, setMouth] = useState(0); const [blink, setBlink] = useState(false);
  useEffect(() => { const iv = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 140); }, 3400); return () => clearInterval(iv); }, []);
  useEffect(() => {
    if (!speaking) { setMouth(0); return; }
    const iv = setInterval(() => setMouth(Math.random()), 110); return () => clearInterval(iv);
  }, [speaking]);
  const speak = () => {
    const line = AVATAR_LINES[mode];
    setSpeaking(true);
    const minShow = setTimeout(() => setSpeaking(false), 3000);
    try {
      const synth = window.speechSynthesis;
      if (synth) { synth.cancel(); const u = new SpeechSynthesisUtterance(line); u.rate = 1.02;
        u.onend = () => { clearTimeout(minShow); setTimeout(() => setSpeaking(false), 400); };
        u.onerror = () => {}; synth.speak(u); return; }
    } catch {}
  };
  const brow = mode === "hacker" ? "M62 78 L92 86 M138 78 L108 86" : mode === "recruiter" ? "M62 80 Q77 72 92 80 M108 80 Q123 72 138 80" : "M62 79 Q77 73 92 79 M108 79 Q123 73 138 79";
  return (
    <div className={card} data-testid="ai-avatar">
      <Head icon={<Volume2 size={14} aria-hidden />} title="AI Avatar — Farhan.exe" sub="Animated SVG avatar with lip-sync-ish mouth, blinking, and expressions per mode. Speech uses your browser's voice; nothing is recorded." />
      <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
        <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0" role="img" aria-label={`Animated avatar of Farhan in ${mode} mode`}>
          <circle cx="100" cy="100" r="96" fill="#07332F" stroke="#0E5A52" strokeOpacity="0.35" />
          <circle cx="100" cy="104" r="62" fill="#17806F" />
          <path d="M38 96 Q40 38 100 36 Q160 38 162 96 Q150 58 100 56 Q50 58 38 96Z" fill="#07332F" />
          <path d={brow} stroke="#07332F" strokeWidth="4" fill="none" strokeLinecap="round" />
          {blink ? <><path d="M64 98 H90 M110 98 H136" stroke="#07332F" strokeWidth="4" strokeLinecap="round" /></>
            : <><circle cx="77" cy="98" r="6" fill="#07332F" /><circle cx="123" cy="98" r="6" fill="#07332F" />
              <circle cx="79" cy="96" r="2" fill="#F7EFDC" /><circle cx="125" cy="96" r="2" fill="#F7EFDC" /></>}
          <path d="M100 104 Q94 118 100 122" stroke="#17806F" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="100" cy="140" rx={speaking ? 12 + mouth * 6 : 13} ry={speaking ? 3 + mouth * 9 : 3.5} fill="#0E5A52" data-testid="avatar-mouth" />
          {mode === "hacker" && <><rect x="52" y="86" width="96" height="20" rx="9" fill="#07332F" opacity="0.92" /><path d="M60 96 H140" stroke="#0E5A52" strokeWidth="2" /></>}
          {mode === "recruiter" && <path d="M84 168 L100 184 L116 168 L108 200 H92Z" fill="#0E5A52" />}
          <circle cx="158" cy="150" r="7" fill={speaking ? "#17806F" : "#0E5A52"} />
        </svg>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Avatar mode">
            {(Object.keys(AVATAR_LINES) as (keyof typeof AVATAR_LINES)[]).map((m) => (
              <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} data-testid={`avatar-mode-${m}`}
                className={`rounded-full px-3.5 py-1.5 text-sm capitalize transition ${mode === m ? "bg-[#E9A319] font-semibold text-black" : "border border-white/20 text-white/70 hover:border-[#0E5A52]"}`}>{m}</button>
            ))}
          </div>
          <p className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-4 text-[15px] leading-relaxed text-white/80" data-testid="avatar-line" aria-live="polite">“{AVATAR_LINES[mode]}”</p>
          <button className={`${btn} mt-4`} onClick={speak} data-testid="avatar-speak"><Volume2 size={15} aria-hidden /> {speaking ? "Speaking…" : "Make him talk"}</button>
        </div>
      </div>
    </div>
  );
}

/* ============ 3. Global visitor globe ============ */
const CITIES = [
  { n: "Bengaluru", lat: 12.97, lon: 77.59, home: true }, { n: "Hyderabad", lat: 17.39, lon: 78.49 }, { n: "Chennai", lat: 13.08, lon: 80.27 },
  { n: "Pune", lat: 18.52, lon: 73.86 }, { n: "Delhi NCR", lat: 28.61, lon: 77.21 }, { n: "Dubai", lat: 25.2, lon: 55.27 },
  { n: "London", lat: 51.5, lon: -0.12 }, { n: "Berlin", lat: 52.52, lon: 13.4 }, { n: "New York", lat: 40.71, lon: -74 },
  { n: "San Francisco", lat: 37.77, lon: -122.42 }, { n: "Singapore", lat: 1.35, lon: 103.82 }, { n: "Tokyo", lat: 35.68, lon: 139.69 },
  { n: "Sydney", lat: -33.87, lon: 151.21 },
];
export function VisitorGlobe() {
  const ref = useRef<HTMLCanvasElement>(null); const [tz, setTz] = useState(""); const [drag, setDrag] = useState(false);
  const rot = useRef(0.6); const reduce = useReducedMotion();
  useEffect(() => { try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch {} }, []);
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0;
    const draw = () => {
      const w = cv.width = cv.clientWidth * 2; const h = cv.height = cv.clientHeight * 2;
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createRadialGradient(cx - R * 0.4, cy - R * 0.4, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#07332F"); g.addColorStop(1, "#07332F");
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(14,90,82,0.4)"; ctx.lineWidth = 2; ctx.stroke();
      // dot lattice sphere
      for (let lat = -75; lat <= 75; lat += 7.5) for (let lon = 0; lon < 360; lon += 7.5) {
        const la = lat * Math.PI / 180, lo = (lon + rot.current * 57.3) * Math.PI / 180;
        const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
        if (z < 0.08) continue;
        ctx.beginPath(); ctx.arc(cx + x * R, cy - y * R, 1.6 + z * 1.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(247,239,220,${0.1 + z * 0.3})`; ctx.fill();
      }
      for (const c of CITIES) {
        const la = c.lat * Math.PI / 180, lo = (c.lon + rot.current * 57.3) * Math.PI / 180;
        const x = Math.cos(la) * Math.sin(lo), y = Math.sin(la), z = Math.cos(la) * Math.cos(lo);
        if (z < 0.05) continue;
        const px = cx + x * R, py = cy - y * R;
        ctx.beginPath(); ctx.arc(px, py, c.home ? 7 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = c.home ? "#0E5A52" : "#17806F"; ctx.fill();
        if (c.home) { ctx.beginPath(); ctx.arc(px, py, 14 + Math.sin(Date.now() / 300) * 4, 0, Math.PI * 2); ctx.strokeStyle = "rgba(14,90,82,0.7)"; ctx.lineWidth = 2; ctx.stroke(); }
        ctx.font = "600 19px ui-monospace, monospace"; ctx.fillStyle = "rgba(247,239,220,0.85)"; ctx.fillText(c.n, px + 11, py + 5);
      }
      if (!reduce && !drag) rot.current += 0.0016;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [reduce, drag]);
  return (
    <div className={card} data-testid="visitor-globe">
      <Head icon={<Globe2 size={14} aria-hidden />} title="Global Visitor Globe" sub={`Drag to spin. Lime pulse = Farhan in Bengaluru; orange = cities he's open to. Your timezone${tz ? `: ${tz}` : ""} — read locally via Intl, no tracking, no fake visitor counts.`} />
      <canvas ref={ref} data-testid="globe-canvas" aria-label="Rotating dot globe with Bengaluru and target cities"
        className="mt-4 h-[320px] w-full cursor-grab touch-none rounded-2xl border border-white/10 bg-black/40 active:cursor-grabbing"
        onPointerDown={(e) => { setDrag(true); (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)}
        onPointerMove={(e) => { if (drag) rot.current += e.movementX * 0.008; }} />
      <p className="mt-3 font-mono text-[11px] text-white/45">Open to Bengaluru · Hyderabad · Chennai · Pune · Noida/Gurugram · global</p>
    </div>
  );
}

/* ============ 4. Neural training simulator (real MLP) ============ */
type Pt = { x: number; y: number; c: number };
function makeData(kind: string): Pt[] {
  const pts: Pt[] = [];
  if (kind === "xor") {
    for (let i = 0; i < 160; i++) { const x = Math.random() * 2 - 1, y = Math.random() * 2 - 1; pts.push({ x, y, c: (x > 0) !== (y > 0) ? 1 : 0 }); }
  } else {
    for (let c = 0; c < 2; c++) for (let i = 0; i < 80; i++) {
      const t = (i / 80) * Math.PI * 2.4 + c * Math.PI; const r = 0.12 + (i / 80) * 0.8;
      pts.push({ x: Math.cos(t) * r + (Math.random() - 0.5) * 0.08, y: Math.sin(t) * r + (Math.random() - 0.5) * 0.08, c });
    }
  }
  return pts;
}
const H = 10;
function initNet() {
  const rnd = () => (Math.random() - 0.5) * 1.6;
  return { w1: Array.from({ length: H }, () => [rnd(), rnd()]), b1: Array(H).fill(0), w2: Array.from({ length: H }, rnd), b2: 0 };
}
type Net = ReturnType<typeof initNet>;
function forward(net: Net, x: number, y: number) {
  const h = net.w1.map((w, i) => Math.tanh(w[0] * x + w[1] * y + net.b1[i]));
  const z = h.reduce((s, v, i) => s + v * net.w2[i], net.b2);
  return { h, p: 1 / (1 + Math.exp(-z)) };
}
export function NeuralTrainer() {
  const [kind, setKind] = useState("xor"); const [data, setData] = useState<Pt[]>(() => makeData("xor"));
  const netRef = useRef<Net>(initNet()); const [epoch, setEpoch] = useState(0); const [loss, setLoss] = useState<number[]>([]);
  const [acc, setAcc] = useState(0); const [training, setTraining] = useState(false); const [lr, setLr] = useState(0.35);
  const cvRef = useRef<HTMLCanvasElement>(null);
  const draw = () => {
    const cv = cvRef.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    const w = cv.width = cv.clientWidth * 2, h = cv.height = cv.clientHeight * 2; const net = netRef.current;
    const cell = 14;
    for (let px = 0; px < w; px += cell) for (let py = 0; py < h; py += cell) {
      const x = (px / w) * 2.4 - 1.2, y = 1.2 - (py / h) * 2.4;
      const { p } = forward(net, x, y);
      ctx.fillStyle = p > 0.5 ? `rgba(247,239,220,${0.08 + (p - 0.5) * 0.5})` : `rgba(247,239,220,${0.08 + (0.5 - p) * 0.5})`;
      ctx.fillRect(px, py, cell, cell);
    }
    for (const pt of data) {
      const px = ((pt.x + 1.2) / 2.4) * w, py = ((1.2 - pt.y) / 2.4) * h;
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = pt.c ? "#0E5A52" : "#17806F"; ctx.fill(); ctx.strokeStyle = "#07332F"; ctx.lineWidth = 1.5; ctx.stroke();
    }
  };
  useEffect(draw, [data, epoch]);
  useEffect(() => {
    if (!training) return;
    const iv = setInterval(() => {
      const net = netRef.current; let totalLoss = 0, correct = 0;
      for (let step = 0; step < 6; step++) for (const pt of data) {
        const { h, p } = forward(net, pt.x, pt.y);
        const dz = p - pt.c;
        if (step === 0) { totalLoss += -(pt.c * Math.log(p + 1e-9) + (1 - pt.c) * Math.log(1 - p + 1e-9)); if ((p > 0.5 ? 1 : 0) === pt.c) correct++; }
        for (let i = 0; i < H; i++) {
          const dh = dz * net.w2[i] * (1 - h[i] * h[i]);
          net.w2[i] -= lr * dz * h[i] / data.length * 8;
          net.w1[i][0] -= lr * dh * pt.x / data.length * 8;
          net.w1[i][1] -= lr * dh * pt.y / data.length * 8;
          net.b1[i] -= lr * dh / data.length * 8;
        }
        net.b2 -= lr * dz / data.length * 8;
      }
      setEpoch((e) => e + 6); setAcc(Math.round((correct / data.length) * 100));
      setLoss((l) => [...l.slice(-59), totalLoss / data.length]);
    }, 60);
    return () => clearInterval(iv);
  }, [training, data, lr]);
  const reset = (k = kind) => { setTraining(false); netRef.current = initNet(); setData(makeData(k)); setEpoch(0); setLoss([]); setAcc(0); };
  const lossPath = loss.map((v, i) => `${(i / Math.max(1, loss.length - 1)) * 100},${34 - Math.min(1, v / 1.2) * 32}`).join(" ");
  return (
    <div className={card} data-testid="neural-trainer">
      <Head icon={<Brain size={14} aria-hidden />} title="Neural Training Simulator — real MLP" sub="A genuine 2→10→1 tanh network training in your browser with backprop. Lime vs orange decision boundary, live loss curve." />
      <canvas ref={cvRef} data-testid="nn-canvas" aria-label="Neural network decision boundary" className="mt-4 h-[260px] w-full rounded-2xl border border-white/10 bg-black/50" />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className={btn} onClick={() => setTraining(!training)} data-testid="nn-train">{training ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}{training ? "Pause" : "Train"}</button>
        <button className={ghost} onClick={() => reset()} data-testid="nn-reset"><RotateCcw size={15} aria-hidden /> Reset</button>
        {(["xor", "spiral"] as const).map((k) => (
          <button key={k} onClick={() => { setKind(k); reset(k); }} aria-pressed={kind === k} data-testid={`nn-data-${k}`}
            className={`rounded-full px-3.5 py-1.5 text-sm capitalize ${kind === k ? "bg-white font-semibold text-black" : "border border-white/20 text-white/70"}`}>{k}</button>
        ))}
        <label className="ml-auto flex items-center gap-2 font-mono text-[11px] text-white/55">LR {lr.toFixed(2)}
          <input type="range" min={0.05} max={1} step={0.05} value={lr} onChange={(e) => setLr(+e.target.value)} aria-label="Learning rate" className="w-24 accent-[#0E5A52]" /></label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs tabular-nums text-white/60">
        <span data-testid="nn-epoch">epoch {epoch}</span>
        <span data-testid="nn-acc">accuracy {acc}%</span>
        <span data-testid="nn-loss">loss {loss.length ? loss[loss.length - 1].toFixed(3) : "—"}</span>
        <svg viewBox="0 0 100 36" className="h-9 w-36" aria-hidden><polyline points={lossPath} fill="none" stroke="#0E5A52" strokeWidth="2" /></svg>
      </div>
    </div>
  );
}

/* ============ 5. RAG simulator ============ */
const DOCS = [
  { id: "twiggy", title: "Twiggy Genie", text: "MCP food ordering agent FastAPI PostgreSQL fail-closed SQL guardrails allergen NULL excluded diet hierarchy confirmation lock 91 tests AccioJob live" },
  { id: "clipforge", title: "ClipForge AI", text: "hybrid cloud local video pipeline Next.js FastAPI Faster-Whisper Ollama OpenCV MediaPipe FFmpeg 9:16 shorts RTX 2050 4GB CPU fallback live v0.1 Render" },
  { id: "agentos", title: "AgentOS", text: "multi-agent SaaS platform five workflow modules twelve REST APIs LangGraph orchestration research code analysis planning execution" },
  { id: "pacecheck", title: "PaceCheck", text: "pre-edit structural video linter talking-head Shorts silences 300ms visual static 3s Whisper JSON Premiere Pro XML V1 architecture" },
  { id: "nit", title: "NIT Calicut research", text: "research intern seismic time-series Temporal Fusion Transformer 22 percent accuracy gain XGBoost KNN 16694 records PyTorch deep learning" },
  { id: "profile", title: "Profile", text: "Farhan Akhtar Makandar AI ML Python software engineer Bengaluru B.E. Yenepoya VTU immediately available NVIDIA AWS IBM certifications English Hindi Kannada Urdu" },
];
function embed(text: string): number[] {
  const v = Array(64).fill(0);
  for (const tok of text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)) {
    let h = 0; for (const ch of tok) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    v[h % 64] += 1; v[(h >> 6) % 64] += 0.5;
  }
  const n = Math.hypot(...v) || 1; return v.map((x) => x / n);
}
export function RagSimulator() {
  const [q, setQ] = useState("How do the allergen guardrails work?");
  const [results, setResults] = useState<{ doc: typeof DOCS[0]; score: number }[]>([]);
  const [answer, setAnswer] = useState("");
  const docVecs = useMemo(() => DOCS.map((d) => embed(`${d.title} ${d.text}`)), []);
  const run = () => {
    const qv = embed(q);
    const qToks = new Set(q.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 2));
    const scored = DOCS.map((doc, i) => {
      const docToks = new Set(`${doc.title} ${doc.text}`.toLowerCase().split(/[^a-z0-9]+/));
      const overlap = [...qToks].filter((t) => docToks.has(t)).length;
      return { doc, score: docVecs[i].reduce((s, v, j) => s + v * qv[j], 0) + overlap * 0.09 };
    })
      .sort((a, b) => b.score - a.score);
    setResults(scored);
    const top = scored.slice(0, 2).filter((r) => r.score > 0.05);
    setAnswer(top.length
      ? top.map((r, i) => `${r.doc.text.split(" ").slice(0, 18).join(" ")}… [${i + 1}]`).join(" ")
      : "No chunk cleared the similarity threshold — fail-closed: I won't invent an answer. Try asking about Twiggy, ClipForge, or the seismic research.");
  };
  return (
    <div className={card} data-testid="rag-simulator">
      <Head icon={<Database size={14} aria-hidden />} title="RAG Simulator — toy vectors, real retrieval" sub="6 portfolio chunks embedded as 64-dim hash vectors in-browser. Cosine retrieval, ranked chunks, cited answer. Honestly a toy — the production RAG work is in the projects." />
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); run(); }}>
        <input className={input} value={q} onChange={(e) => setQ(e.target.value)} data-testid="rag-query" aria-label="RAG query" placeholder="Ask the portfolio…" />
        <button className={`${btn} shrink-0`} type="submit" data-testid="rag-run">Retrieve</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {["allergen guardrails", "video shorts pipeline", "seismic accuracy", "languages and certifications"].map((s) => (
          <button key={s} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/60 hover:border-[#0E5A52] hover:text-[#0E5A52]"
            onClick={() => setQ(s)}>{s}</button>
        ))}
      </div>
      {results.length > 0 && (
        <div className="mt-4 space-y-2" data-testid="rag-results">
          {results.map((r, i) => (
            <div key={r.doc.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5">
              <span className="font-mono text-[11px] text-[#0E5A52]">[{i + 1}]</span>
              <span className="min-w-0 flex-1 truncate text-sm text-white/80">{r.doc.title}</span>
              <span className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10"><span className="block h-full bg-[#0E5A52]" style={{ width: `${Math.max(2, r.score * 100)}%` }} /></span>
              <span className="font-mono text-[11px] tabular-nums text-white/55">{r.score.toFixed(3)}</span>
            </div>
          ))}
          <p className="rounded-xl border border-[#0E5A52]/30 bg-[#0E5A52]/[0.06] p-4 text-sm leading-relaxed text-white/85" data-testid="rag-answer" aria-live="polite">{answer}</p>
        </div>
      )}
    </div>
  );
}

/* ============ 6. Multi-agent city ============ */
const CITY_AGENTS = [
  { n: "Router", c: "#0E5A52", e: "🧭" }, { n: "Research", c: "#17806F", e: "🔎" }, { n: "Code", c: "#17806F", e: "💻" },
  { n: "Guardrail", c: "#17806F", e: "🛡️" }, { n: "Memory", c: "#17806F", e: "🧠" },
];
const CITY_TASKS = ["search_restaurants", "embed docs", "lint silence >300ms", "check allergen NULL", "render 9:16", "confirm ₹2,450", "index RAG chunk", "track_order"];
export function AgentCity() {
  const ref = useRef<HTMLCanvasElement>(null); const [running, setRunning] = useState(false);
  const [done, setDone] = useState(0); const [log, setLog] = useState<string[]>(["city idle — press Start shift"]);
  const state = useRef(CITY_AGENTS.map((a, i) => ({ ...a, x: 0.15 + i * 0.17, y: 0.75, tx: 0.1 + i * 0.2, ty: 0.6, task: CITY_TASKS[i % CITY_TASKS.length], wait: 20 + Math.random() * 30 })));
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0;
    const draw = () => {
      const w = cv.width = cv.clientWidth * 2, h = cv.height = cv.clientHeight * 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#07332F"; ctx.fillRect(0, 0, w, h);
      // buildings
      for (let i = 0; i < 9; i++) {
        const bw = w / 9, bh = h * (0.25 + ((i * 37) % 40) / 100);
        ctx.fillStyle = i % 2 ? "#07332F" : "#07332F"; ctx.fillRect(i * bw + 6, h * 0.78 - bh, bw - 12, bh);
        ctx.fillStyle = "rgba(14,90,82,0.55)";
        for (let wy = 0; wy < 5; wy++) for (let wx = 0; wx < 3; wx++)
          if ((i * 7 + wy * 3 + wx) % 3) ctx.fillRect(i * bw + 16 + wx * (bw / 3.4), h * 0.78 - bh + 14 + wy * (bh / 6), 9, 12);
      }
      ctx.fillStyle = "#07332F"; ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.strokeStyle = "rgba(247,239,220,0.25)"; ctx.setLineDash([26, 22]); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, h * 0.89); ctx.lineTo(w, h * 0.89); ctx.stroke(); ctx.setLineDash([]);
      for (const a of state.current) {
        if (running) {
          const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
          if (d < 0.012) {
            a.wait--;
            if (a.wait <= 0) {
              if (a.task) { setDone((v) => v + 1); setLog((l) => [`✓ ${a.n} completed ${a.task}`, ...l].slice(0, 5)); }
              a.task = CITY_TASKS[Math.floor(Math.random() * CITY_TASKS.length)];
              a.tx = 0.06 + Math.random() * 0.88; a.ty = 0.55 + Math.random() * 0.36; a.wait = 22 + Math.random() * 36;
            }
          } else { a.x += (dx / d) * 0.007; a.y += (dy / d) * 0.007; }
        }
        const px = a.x * w, py = a.y * h;
        ctx.beginPath(); ctx.arc(px, py, 17, 0, Math.PI * 2); ctx.fillStyle = a.c; ctx.fill();
        ctx.font = "22px serif"; ctx.textAlign = "center"; ctx.fillText(a.e, px, py + 8);
        ctx.font = "600 18px ui-monospace, monospace"; ctx.fillStyle = "#F7EFDC"; ctx.fillText(a.n, px, py - 28);
        if (a.task) { ctx.font = "15px ui-monospace, monospace"; ctx.fillStyle = "rgba(247,239,220,0.6)"; ctx.fillText(a.task, px, py + 38); }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw); return () => cancelAnimationFrame(raf);
  }, [running]);
  return (
    <div className={`${card} xl:col-span-2`} data-testid="agent-city">
      <Head icon={<Building2 size={14} aria-hidden />} title="Multi-Agent City" sub="Five agents commute between buildings completing real tool tasks from Farhan's systems. Simulation — the production orchestration is AgentOS (5 modules, 12 APIs)." />
      <canvas ref={ref} data-testid="city-canvas" aria-label="Animated city with five agents completing tasks" className="mt-4 h-[300px] w-full rounded-2xl border border-white/10" />
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className={btn} onClick={() => setRunning(!running)} data-testid="city-toggle">{running ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}{running ? "End shift" : "Start shift"}</button>
        <span className="font-mono text-xs tabular-nums text-white/60" data-testid="city-done">tasks completed: {done}</span>
      </div>
      <ul className="mt-3 space-y-1 font-mono text-[12px] text-white/55" aria-live="polite">
        {log.map((l, i) => <li key={`${l}-${i}`}>{l}</li>)}
      </ul>
    </div>
  );
}

/* ============ 7. Portfolio stock ticker (simulation) ============ */
const STOCKS = [
  { s: "TWGY", n: "Twiggy Genie", base: 912 }, { s: "CLIP", n: "ClipForge AI", base: 640 },
  { s: "AGOS", n: "AgentOS", base: 512 }, { s: "PACE", n: "PaceCheck", base: 388 },
  { s: "SEIS", n: "Seismic TFT", base: 1220 }, { s: "RAGX", n: "Agentic RAG", base: 845 },
];
export function StockTicker() {
  const [live, setLive] = useState(true);
  const [series, setSeries] = useState(() => STOCKS.map((s) => Array.from({ length: 28 }, (_, i) => s.base * (1 + Math.sin(i / 4 + s.base) * 0.02))));
  useEffect(() => {
    if (!live) return;
    const iv = setInterval(() => setSeries((prev) => prev.map((row) => {
      const last = row[row.length - 1];
      const next = Math.max(10, last * (1 + (Math.random() - 0.47) * 0.018));
      return [...row.slice(1), next];
    })), 900);
    return () => clearInterval(iv);
  }, [live]);
  return (
    <div className={`${card} xl:col-span-2`} data-testid="stock-ticker">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Head icon={<TrendingUp size={14} aria-hidden />} title="Portfolio Exchange — $FARHAN" sub="Projects as tickers with simulated sparkline random walks. Pure simulation for fun — no real prices, no financial claims." />
        <button className={ghost} onClick={() => setLive(!live)} data-testid="ticker-toggle" aria-pressed={live}>{live ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}{live ? "Pause market" : "Resume"}</button>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-white/10">
        <div className="flex w-max gap-8 bg-black/60 px-4 py-2.5 font-mono text-[12px] tabular-nums" data-testid="ticker-tape">
          {STOCKS.map((s, i) => {
            const row = series[i]; const chg = ((row[row.length - 1] / row[0]) - 1) * 100;
            return <span key={s.s} className="whitespace-nowrap text-white/75">{s.s} <span className="text-white">{row[row.length - 1].toFixed(0)}</span>{" "}
              <span className={chg >= 0 ? "text-[#17806F]" : "text-[#17806F]"}>{chg >= 0 ? "▲" : "▼"} {Math.abs(chg).toFixed(1)}%</span></span>;
          })}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3">
          {STOCKS.map((s, i) => {
            const row = series[i]; const min = Math.min(...row), max = Math.max(...row);
            const pts = row.map((v, j) => `${(j / (row.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26}`).join(" ");
            const up = row[row.length - 1] >= row[0];
            return (
              <div key={s.s} className="border-t border-white/[0.07] p-4 sm:border-r" data-testid={`stock-${s.s}`}>
                <p className="flex items-baseline justify-between"><span className="font-mono font-bold text-white">{s.s}</span>
                  <span className="font-mono text-sm tabular-nums text-white/70">{row[row.length - 1].toFixed(0)}</span></p>
                <p className="text-xs text-white/45">{s.n}</p>
                <svg viewBox="0 0 100 34" className="mt-2 h-10 w-full" aria-hidden>
                  <polyline points={pts} fill="none" stroke={up ? "#17806F" : "#17806F"} strokeWidth="2" />
                </svg>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ============ 8. Time capsule ============ */
type Capsule = { id: number; msg: string; unlock: string; created: string };
export function TimeCapsule() {
  const [msg, setMsg] = useState(""); const [date, setDate] = useState("");
  const [capsules, setCapsules] = useState<Capsule[]>([]); const [note, setNote] = useState("");
  useEffect(() => { try { setCapsules(JSON.parse(localStorage.getItem("farhanos-capsules") || "[]")); } catch {} }, []);
  const save = (list: Capsule[]) => { setCapsules(list); try { localStorage.setItem("farhanos-capsules", JSON.stringify(list)); } catch {} };
  const seal = () => {
    if (!msg.trim() || !date) { setNote("Write a message and pick an unlock date first."); return; }
    save([{ id: Date.now(), msg: msg.trim(), unlock: date, created: new Date().toISOString().slice(0, 10) }, ...capsules]);
    setMsg(""); setNote("Sealed 🔒 Stored only in this browser's localStorage.");
  };
  const exportAll = () => {
    const blob = new Blob([JSON.stringify(capsules, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "farhanos-time-capsules.json"; a.click();
    URL.revokeObjectURL(a.href);
  };
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className={card} data-testid="time-capsule">
      <Head icon={<Hourglass size={14} aria-hidden />} title="Time Capsule — to future Farhan" sub="Seal a message with an unlock date. Stored only on this device (localStorage), exportable as JSON. Locked capsules stay hidden until their date." />
      <textarea className={`${input} mt-4 min-h-[84px]`} value={msg} onChange={(e) => setMsg(e.target.value)}
        data-testid="capsule-msg" aria-label="Capsule message" placeholder="Dear future Farhan, by the time you read this…" />
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <input type="date" className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white [color-scheme:dark]"
          value={date} onChange={(e) => setDate(e.target.value)} data-testid="capsule-date" aria-label="Unlock date" />
        <button className={btn} onClick={seal} data-testid="capsule-seal">Seal capsule</button>
        <button className={ghost} onClick={exportAll} disabled={!capsules.length} data-testid="capsule-export"><Download size={14} aria-hidden /> Export</button>
      </div>
      {note && <p className="mt-3 text-sm text-[#0E5A52]" aria-live="polite">{note}</p>}
      <ul className="mt-4 space-y-2" data-testid="capsule-list">
        {capsules.map((c) => {
          const unlocked = c.unlock <= today;
          return (
            <li key={c.id} className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/40 p-3.5">
              <span aria-hidden>{unlocked ? "🔓" : "🔒"}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-white/85">{unlocked ? c.msg : "Sealed message — contents hidden"}</span>
                <span className="font-mono text-[11px] tabular-nums text-white/45">sealed {c.created} · unlocks {c.unlock}</span>
              </span>
              <button onClick={() => save(capsules.filter((x) => x.id !== c.id))} aria-label="Delete capsule"
                className="text-white/40 transition hover:text-[#17806F]"><Trash2 size={15} aria-hidden /></button>
            </li>
          );
        })}
        {!capsules.length && <li className="text-sm text-white/45">No capsules yet — future you is waiting.</li>}
      </ul>
    </div>
  );
}

/* ============ 9. Accessibility suite + shortcuts ============ */
const A11Y = [
  { id: "a11y-dyslexia", label: "Dyslexia-friendly spacing", desc: "Wider letter/word spacing, taller lines" },
  { id: "a11y-contrast", label: "High contrast", desc: "Boosts text contrast site-wide" },
  { id: "a11y-large", label: "Large text", desc: "Scales base font up ~18%" },
  { id: "a11y-motion", label: "Reduce motion", desc: "Kills animations & transitions" },
] as const;
const SHORTCUTS: [string, string][] = [
  ["⌘K / Ctrl+K", "Command palette"], ["?", "This shortcuts help"], ["Esc", "Close dialog / drawer / film"],
  ["→", "Next film chapter"], ["farhan", "Type it anywhere — matrix easter egg"], ["Konami ↑↑↓↓←→←→BA", "Root access"],
];
export function AccessibilitySuite() {
  const [on, setOn] = useState<Record<string, boolean>>({}); const [help, setHelp] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("farhanos-a11y") || "{}");
      setOn(saved);
      for (const k of Object.keys(saved)) document.documentElement.classList.toggle(k, !!saved[k]);
    } catch {}
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "?" && tag !== "INPUT" && tag !== "TEXTAREA") setHelp((v) => !v);
      if (e.key === "Escape") setHelp(false);
    };
    document.addEventListener("keydown", onKey); return () => document.removeEventListener("keydown", onKey);
  }, []);
  const toggle = (id: string) => {
    const next = { ...on, [id]: !on[id] }; setOn(next);
    document.documentElement.classList.toggle(id, next[id]);
    try { localStorage.setItem("farhanos-a11y", JSON.stringify(next)); } catch {}
  };
  return (
    <div className={card} data-testid="a11y-suite">
      <Head icon={<Accessibility size={14} aria-hidden />} title="Accessibility Suite" sub="Real toggles that restyle the whole OS, persisted on this device. Press ? anywhere for keyboard shortcuts." />
      <div className="mt-4 space-y-2.5">
        {A11Y.map((a) => (
          <button key={a.id} onClick={() => toggle(a.id)} aria-pressed={!!on[a.id]} data-testid={a.id}
            className={`flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition ${on[a.id] ? "border-[#0E5A52] bg-[#0E5A52]/[0.08]" : "border-white/12 bg-black/30 hover:border-white/35"}`}>
            <span><span className="block font-medium text-white">{a.label}</span><span className="text-sm text-white/55">{a.desc}</span></span>
            <span aria-hidden className={`relative h-6 w-11 shrink-0 rounded-full transition ${on[a.id] ? "bg-[#0E5A52]" : "bg-white/20"}`}>
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-black transition-all ${on[a.id] ? "left-[22px]" : "left-0.5 bg-white"}`} />
            </span>
          </button>
        ))}
      </div>
      <button className={`${ghost} mt-4`} onClick={() => setHelp(true)} data-testid="shortcuts-open">⌨️ Keyboard shortcuts (?)</button>
      <AnimatePresence>
        {help && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} data-testid="shortcuts-modal"
            className="fixed inset-0 z-[98] grid place-items-center bg-black/75 p-4 backdrop-blur-sm" onClick={() => setHelp(false)}>
            <motion.div initial={{ y: 24 }} animate={{ y: 0 }} exit={{ y: 16, opacity: 0 }} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts"
              className="w-full max-w-md rounded-[28px] border border-white/15 bg-[#07332F] p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <h3 className="text-2xl font-bold text-white">Keyboard shortcuts</h3>
                <button onClick={() => setHelp(false)} aria-label="Close shortcuts" className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white hover:border-[#0E5A52]"><X size={16} aria-hidden /></button>
              </div>
              <dl className="mt-5 space-y-3">
                {SHORTCUTS.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-4">
                    <dt><kbd className="rounded-lg border border-white/25 bg-white/[0.06] px-2.5 py-1 font-mono text-[12px] text-[#0E5A52]">{k}</kbd></dt>
                    <dd className="text-right text-sm text-white/70">{v}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============ 10. i18n EN / Hindi / Kannada / Urdu ============ */
const I18N = {
  en: { name: "English", dir: "ltr", hello: "Hello, I'm Farhan", role: "AI/ML & Python Software Engineer", open: "Open to roles · Immediate", work: "Selected Work", writing: "Field Notes", contact: "Let's Talk", download: "Download Resume", based: "Based in Bengaluru, India" },
  hi: { name: "हिन्दी", dir: "ltr", hello: "नमस्ते, मैं फ़रहान हूँ", role: "AI/ML और Python सॉफ़्टवेयर इंजीनियर", open: "नौकरी के लिए उपलब्ध · तुरंत", work: "चुना हुआ काम", writing: "फ़ील्ड नोट्स", contact: "बात करते हैं", download: "रिज़्यूमे डाउनलोड करें", based: "बेंगलुरु, भारत में स्थित" },
  kn: { name: "ಕನ್ನಡ", dir: "ltr", hello: "ನಮಸ್ಕಾರ, ನಾನು ಫರ್ಹಾನ್", role: "AI/ML ಮತ್ತು Python ಸಾಫ್ಟ್‌ವೇರ್ ಎಂಜಿನಿಯರ್", open: "ಕೆಲಸಕ್ಕೆ ಲಭ್ಯ · ತಕ್ಷಣ", work: "ಆಯ್ದ ಕೆಲಸ", writing: "ಫೀಲ್ಡ್ ನೋಟ್ಸ್", contact: "ಮಾತನಾಡೋಣ", download: "ರೆಸ್ಯೂಮೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ", based: "ಬೆಂಗಳೂರು, ಭಾರತದಲ್ಲಿ ನೆಲೆಸಿದ್ದಾರೆ" },
  ur: { name: "اردو", dir: "rtl", hello: "السلام علیکم، میں فرحان ہوں", role: "AI/ML اور Python سافٹ ویئر انجینئر", open: "ملازمت کے لیے دستیاب · فوری", work: "منتخب کام", writing: "فیلڈ نوٹس", contact: "بات کرتے ہیں", download: "ریزیومے ڈاؤن لوڈ کریں", based: "بنگلورو، بھارت میں مقیم" },
} as const;
type Lang = keyof typeof I18N;
export function I18nPanel() {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { try { const s = localStorage.getItem("farhanos-lang"); if (s && s in I18N) setLang(s as Lang); } catch {} }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem("farhanos-lang", l); } catch {} };
  const t = I18N[lang];
  return (
    <div className={`${card} xl:col-span-2`} data-testid="i18n-panel">
      <Head icon={<Languages size={14} aria-hidden />} title="Four Languages, One Engineer" sub="Farhan speaks English, Hindi, Kannada and Urdu. Switch the key UI strings — Urdu flips to RTL. Full-site translation is honestly scoped to this panel." />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Language">
        {(Object.keys(I18N) as Lang[]).map((l) => (
          <button key={l} onClick={() => pick(l)} aria-pressed={lang === l} data-testid={`i18n-${l}`}
            className={`rounded-full px-4 py-2 text-sm transition ${lang === l ? "bg-[#E9A319] font-semibold text-black" : "border border-white/20 text-white/70 hover:border-[#0E5A52]"}`}>{I18N[l].name}</button>
        ))}
      </div>
      <div dir={t.dir} data-testid="i18n-card" className="mt-5 rounded-2xl border border-white/12 bg-black/40 p-6">
        <p className="text-3xl font-bold tracking-tight text-white" data-testid="i18n-hello">{t.hello}</p>
        <p className="mt-1.5 text-[#0E5A52]">{t.role}</p>
        <p className="mt-3 flex items-center gap-2 text-sm text-white/65">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#17806F]" aria-hidden />{t.open} · {t.based}
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <span className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">{t.work}</span>
          <span className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">{t.writing}</span>
          <span className="rounded-full bg-[#0E5A52] px-4 py-2 text-sm font-semibold text-[#F7EFDC]">{t.contact}</span>
          <a href="/resume/Farhan_Akhtar_Resume.pdf" download="Farhan_Akhtar_Makandar_Resume.pdf"
            className="rounded-full border border-[#0E5A52]/60 px-4 py-2 text-sm text-[#0E5A52]">{t.download}</a>
        </div>
      </div>
    </div>
  );
}

/* ============ Section ============ */
export function Round6Section() {
  return (
    <div className="grid gap-6 xl:grid-cols-2" data-testid="round6-section">
      <CinematicIntro />
      <AiAvatar />
      <VisitorGlobe />
      <NeuralTrainer />
      <RagSimulator />
      <AgentCity />
      <StockTicker />
      <TimeCapsule />
      <AccessibilitySuite />
      <I18nPanel />
    </div>
  );
}
export default Round6Section;
