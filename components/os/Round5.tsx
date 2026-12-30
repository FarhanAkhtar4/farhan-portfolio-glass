"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Maximize, Minimize, Play, Plus, RotateCcw, Sparkles, X, ZoomIn, ZoomOut } from "lucide-react";
import { projects } from "@/data/portfolio";
import { universe } from "@/data/universe";
import { unlockQuest } from "./Round4";

const card = "rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7";
const kicker = "font-mono text-[11px] uppercase tracking-[0.2em] text-[#E0A93E]";

/* ===== Reality bend + portals + fullscreen + time sky ===== */
const PORTALS = [
  { id: "work", label: "🌀 Flagships" }, { id: "lab", label: "🌀 The Lab" }, { id: "universe", label: "🌀 Universe" },
  { id: "round4", label: "🌀 Boss Arena" }, { id: "writing", label: "🌀 Field Notes" }, { id: "contact", label: "🌀 Contact" },
];
function skyForHour(h: number) {
  if (h < 5) return { name: "Deep night", grad: "linear-gradient(180deg,#050510,#10102a 55%,#1b1035)", emoji: "🌌", tint: "rgba(80,80,255,0.10)" };
  if (h < 8) return { name: "Dawn", grad: "linear-gradient(180deg,#2b1a3a,#b44a5a 55%,#ff9a5c)", emoji: "🌅", tint: "rgba(255,140,80,0.10)" };
  if (h < 12) return { name: "Morning", grad: "linear-gradient(180deg,#7ec8e3,#cfeef7 60%,#fff3d6)", emoji: "☀️", tint: "rgba(255,220,120,0.07)" };
  if (h < 17) return { name: "Afternoon", grad: "linear-gradient(180deg,#4aa8dd,#a8dcf0 60%,#ffe9b8)", emoji: "🌤️", tint: "rgba(120,200,255,0.06)" };
  if (h < 20) return { name: "Golden hour", grad: "linear-gradient(180deg,#3a2a5a,#c94f6d 55%,#ffb347)", emoji: "🌇", tint: "rgba(255,150,70,0.11)" };
  return { name: "Night", grad: "linear-gradient(180deg,#070714,#141430 60%,#241040)", emoji: "🌙", tint: "rgba(120,90,255,0.10)" };
}
export function RealityControls() {
  const [bent, setBent] = useState(false);
  const [portal, setPortal] = useState<string | null>(null);
  const [fs, setFs] = useState(false);
  const [skyOn, setSkyOn] = useState(false);
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    setHour(new Date().getHours());
    const onFs = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => { document.removeEventListener("fullscreenchange", onFs); document.documentElement.classList.remove("reality-bent"); };
  }, []);
  const toggleBend = () => {
    const next = !bent; setBent(next);
    document.documentElement.classList.toggle("reality-bent", next);
    if (next) unlockQuest("shake");
  };
  const jump = (id: string) => {
    setPortal(id);
    setTimeout(() => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); }, 650);
    setTimeout(() => setPortal(null), 1250);
  };
  const toggleFs = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch {}
  };
  const sky = skyForHour(hour ?? 12);
  return (
    <div className={`${card} relative overflow-hidden xl:col-span-2`} data-testid="reality-controls">
      {skyOn && <div aria-hidden className="pointer-events-none fixed inset-0 z-[45]" style={{ background: sky.tint, mixBlendMode: "screen" }} data-testid="sky-tint" />}
      <AnimatePresence>
        {portal && (
          <motion.div data-testid="portal-overlay" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[92] grid place-items-center bg-black/40">
            {[0, 1, 2, 3].map((i) => (
              <motion.span key={i} initial={{ scale: 0.1, opacity: 0.9 }} animate={{ scale: 3.2, opacity: 0 }} transition={{ duration: 1.1, delay: i * 0.12, ease: "easeOut" }}
                className="absolute h-56 w-56 rounded-full border-4 border-[#E0A93E]" />
            ))}
            <motion.p initial={{ scale: 0.6 }} animate={{ scale: 1.6 }} transition={{ duration: 1 }} className="text-6xl">🌀</motion.p>
          </motion.div>
        )}
      </AnimatePresence>
      <p className={kicker}>🌀 Reality controls — round 4+</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Bend it. Portal it. Immerse it.</h3>
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <div className="flex flex-wrap gap-2">
            <button onClick={toggleBend} data-testid="reality-bend" aria-pressed={bent}
              className={`rounded-full px-5 py-2.5 font-semibold transition hover:scale-105 ${bent ? "bg-[#FF7A29] text-black" : "bg-[#E0A93E] text-black"}`}>
              {bent ? "Restore reality 🌍" : "Bend reality 🌀"}
            </button>
            <button onClick={toggleFs} data-testid="fullscreen-toggle" aria-pressed={fs}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
              {fs ? <Minimize size={15} aria-hidden /> : <Maximize size={15} aria-hidden />} {fs ? "Exit immersion" : "Fullscreen immersion"}
            </button>
            <button onClick={() => setSkyOn((s) => !s)} data-testid="sky-toggle" aria-pressed={skyOn}
              className="rounded-full border border-white/30 px-5 py-2.5 transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
              {sky.emoji} {skyOn ? "Sky tint off" : "Paint my local sky"}
            </button>
          </div>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Portal network — warp between sections</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PORTALS.map((p) => (
              <button key={p.id} onClick={() => jump(p.id)} data-testid={`portal-${p.id}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm transition hover:rotate-[-2deg] hover:border-[#E0A93E] hover:text-[#E0A93E]">{p.label}</button>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-white/50">Reality-bend inverts gravity: sections float, tilt and glitch. Toggle again to land.</p>
        </div>
        <div className="relative min-h-[150px] overflow-hidden rounded-[22px] border border-white/15" style={{ background: sky.grad }} data-testid="sky-card">
          <p className="absolute left-4 top-4 text-4xl" aria-hidden>{sky.emoji}</p>
          <div className="absolute bottom-4 left-4 text-white drop-shadow">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em]">Your local sky · {hour == null ? "…" : `${String(hour).padStart(2, "0")}:00`}</p>
            <p className="text-2xl font-bold">{sky.name}</p>
            <p className="text-[12px] opacity-85">Theme reacts to your clock — no tracking, no weather API.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ===== AI clone arena ===== */
const PERSONAS = [
  { id: "architect", name: "Farhan · Architect", emoji: "🏛️", color: "#E0A93E" },
  { id: "hacker", name: "Farhan · Hacker", emoji: "💻", color: "#7CFFB2" },
  { id: "recruiter", name: "Farhan · Recruiter", emoji: "🎩", color: "#FFB347" },
];
function debateScript(topic: string): { persona: number; text: string }[] {
  return [
    { persona: 0, text: `On "${topic}": start from constraints. Twiggy Genie taught me safety rules belong in deterministic SQL, not in a prompt.` },
    { persona: 1, text: `Constraints are cute. I shipped it live — 8 MCP tools, Bearer JWT, 91/91 tests green. Ship, then harden.` },
    { persona: 2, text: `Both of you, translate: that's a live product with verified tests. That's the headline a hiring manager reads.` },
    { persona: 0, text: `And ClipForge proves the other half: hybrid cloud-local design around a real 4 GB VRAM ceiling, graceful CPU fallback.` },
    { persona: 1, text: `Sequential model loading, outbound-only agent — no cloud GPU bill, still Live v0.1 in production. Hacker economics.` },
    { persona: 2, text: `Plus research proof: 22% over XGBoost/KNN on 16,694 seismic records at NIT Calicut. Depth and delivery.` },
    { persona: 0, text: `Verdict on "${topic}": architecture first, guardrails always, honest status labels — PaceCheck says V1 Architecture because it is.` },
    { persona: 1, text: `Agreed. Now someone press the deploy button again. 🚀` },
    { persona: 2, text: `Consensus reached. Immediately available, Bengaluru, open to AI/ML & Python roles. Hire the original — clones not included.` },
  ];
}
function CloneArena() {
  const [topic, setTopic] = useState("building AI agents that don't break");
  const [lines, setLines] = useState<{ persona: number; text: string }[]>([]);
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const run = () => {
    if (timer.current) clearInterval(timer.current);
    const script = debateScript(topic.trim() || "building AI agents that don't break");
    setLines([]); setRunning(true); let i = 0;
    timer.current = setInterval(() => {
      i++; setLines(script.slice(0, i));
      if (i >= script.length) { if (timer.current) clearInterval(timer.current); setRunning(false); }
    }, 950);
  };
  return (
    <div className={card} data-testid="clone-arena">
      <p className={kicker}>🧬 AI clone arena</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Three Farhans walk into a debate</h3>
      <p className="mt-2 text-[14px] text-white/60">Architect vs Hacker vs Recruiter — scripted from verified facts, streamed live. No hosted LLM, just theatre with receipts.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <input value={topic} onChange={(e) => setTopic(e.target.value)} data-testid="arena-topic" aria-label="Debate topic"
          className="min-w-0 flex-1 rounded-full border border-white/20 bg-black/50 px-5 py-2.5 outline-none focus:border-[#E0A93E]" />
        <button onClick={run} data-testid="arena-run" disabled={running} className="inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-5 py-2.5 font-semibold text-black transition hover:scale-105 disabled:opacity-50">
          <Play size={15} aria-hidden /> {running ? "Debating…" : "Start debate"}
        </button>
      </div>
      <div className="mt-5 space-y-3" data-testid="arena-lines" aria-live="polite">
        {lines.length === 0 && <p className="rounded-2xl border border-dashed border-white/15 px-4 py-6 text-center text-white/45">The clones are stretching. Press start.</p>}
        <AnimatePresence>
          {lines.map((l, i) => {
            const p = PERSONAS[l.persona];
            return (
              <motion.div key={i} initial={{ opacity: 0, x: l.persona === 1 ? 24 : -24 }} animate={{ opacity: 1, x: 0 }}
                className={`max-w-[92%] rounded-[20px] border px-4 py-3 ${l.persona === 1 ? "ml-auto" : ""}`}
                style={{ borderColor: `${p.color}55`, background: `${p.color}0d` }}>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: p.color }}>{p.emoji} {p.name}</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-white/88">{l.text}</p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ===== Build-your-own-agent sandbox ===== */
type NodeKind = "Router" | "LLM" | "RAG" | "Guardrail" | "Tool" | "Memory";
const KIND_META: Record<NodeKind, { emoji: string; color: string }> = {
  Router: { emoji: "🧭", color: "#FFB347" }, LLM: { emoji: "🧠", color: "#E0A93E" }, RAG: { emoji: "📚", color: "#7CD4FF" },
  Guardrail: { emoji: "🛡️", color: "#FF7A7A" }, Tool: { emoji: "🔧", color: "#C49AFF" }, Memory: { emoji: "💾", color: "#7CFFB2" },
};
type SNode = { id: number; kind: NodeKind; x: number; y: number };
function AgentSandbox() {
  const [nodes, setNodes] = useState<SNode[]>([
    { id: 1, kind: "Router", x: 6, y: 42 }, { id: 2, kind: "RAG", x: 30, y: 14 },
    { id: 3, kind: "LLM", x: 52, y: 42 }, { id: 4, kind: "Guardrail", x: 74, y: 14 }, { id: 5, kind: "Tool", x: 88, y: 52 },
  ]);
  const [edges, setEdges] = useState<[number, number][]>([[1, 2], [2, 3], [3, 4], [4, 5]]);
  const [selected, setSelected] = useState<number | null>(null);
  const [log, setLog] = useState<string[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const nextId = useRef(6);
  const dragRef = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const addNode = (kind: NodeKind) => {
    const id = nextId.current++;
    setNodes((n) => [...n, { id, kind, x: 12 + (id * 13) % 70, y: 12 + (id * 17) % 62 }]);
  };
  const clickNode = (id: number) => {
    if (selected == null) { setSelected(id); return; }
    if (selected === id) { setSelected(null); return; }
    setEdges((e) => (e.some(([a, b]) => a === selected && b === id) ? e : [...e, [selected, id]]));
    setSelected(null);
  };
  const runSim = () => {
    const order: number[] = []; const seen = new Set<number>();
    const starts = nodes.filter((n) => !edges.some(([, b]) => b === n.id));
    const queue = (starts.length ? starts : nodes.slice(0, 1)).map((n) => n.id);
    while (queue.length) {
      const id = queue.shift()!; if (seen.has(id)) continue; seen.add(id); order.push(id);
      edges.filter(([a]) => a === id).forEach(([, b]) => queue.push(b));
    }
    nodes.forEach((n) => { if (!seen.has(n.id)) order.push(n.id); });
    setLog([]); setActive(null);
    const lines: Record<NodeKind, string> = {
      Router: "🧭 Router: intent classified → agent graph", RAG: "📚 RAG: retrieved grounded context",
      LLM: "🧠 LLM: reasoning over context + tools", Guardrail: "🛡️ Guardrail: fail-closed checks passed ✓",
      Tool: "🔧 Tool: executed with validated arguments", Memory: "💾 Memory: state persisted for next turn",
    };
    order.forEach((id, i) => {
      setTimeout(() => {
        const node = nodes.find((n) => n.id === id); if (!node) return;
        setActive(id); setLog((l) => [...l, lines[node.kind]]);
        if (i === order.length - 1) setTimeout(() => { setActive(null); setLog((l) => [...l, "✅ Simulation complete — your agent held together."]); }, 650);
      }, i * 650);
    });
  };
  const reset = () => {
    setNodes([{ id: 1, kind: "Router", x: 6, y: 42 }, { id: 2, kind: "RAG", x: 30, y: 14 }, { id: 3, kind: "LLM", x: 52, y: 42 }, { id: 4, kind: "Guardrail", x: 74, y: 14 }, { id: 5, kind: "Tool", x: 88, y: 52 }]);
    setEdges([[1, 2], [2, 3], [3, 4], [4, 5]]); setLog([]); setSelected(null); nextId.current = 6;
  };
  return (
    <div className={`${card} xl:col-span-2`} data-testid="agent-sandbox">
      <p className={kicker}>🧩 Build-your-own-agent sandbox</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Drag nodes. Wire them. Run your agent.</h3>
      <p className="mt-2 text-[14px] text-white/60">Add nodes from the palette, drag to arrange, click one node then another to connect, then run the simulation packet through your graph.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(KIND_META) as NodeKind[]).map((k) => (
          <button key={k} onClick={() => addNode(k)} data-testid={`sandbox-add-${k.toLowerCase()}`}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition hover:scale-105" style={{ borderColor: `${KIND_META[k].color}88`, color: KIND_META[k].color }}>
            <Plus size={13} aria-hidden /> {KIND_META[k].emoji} {k}
          </button>
        ))}
        <button onClick={runSim} data-testid="sandbox-run" className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-5 py-2 font-semibold text-black transition hover:scale-105"><Play size={15} aria-hidden /> Run simulation</button>
        <button onClick={reset} data-testid="sandbox-reset" aria-label="Reset sandbox" className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-sm transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><RotateCcw size={14} aria-hidden /> Reset</button>
      </div>
      <div ref={boardRef} data-testid="sandbox-board" className="relative mt-4 h-[340px] touch-none overflow-hidden rounded-[24px] border border-white/12 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[length:26px_26px] bg-black/60">
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          {edges.map(([a, b], i) => {
            const na = nodes.find((n) => n.id === a); const nb = nodes.find((n) => n.id === b);
            if (!na || !nb) return null;
            return <line key={i} x1={`${na.x}%`} y1={`${na.y}%`} x2={`${nb.x}%`} y2={`${nb.y}%`} stroke={active === b ? "#E0A93E" : "rgba(224,169,62,0.4)"} strokeWidth={active === b ? 3 : 1.6} strokeDasharray="5 5" />;
          })}
        </svg>
        {nodes.map((n) => (
          <button key={n.id} data-testid={`sandbox-node-${n.id}`} aria-label={`${n.kind} node — drag to move, click to connect`}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-2xl border bg-[#111110] px-3.5 py-2.5 text-sm font-semibold shadow-lg transition active:cursor-grabbing"
            style={{ left: `${n.x}%`, top: `${n.y}%`, borderColor: selected === n.id || active === n.id ? "#E0A93E" : `${KIND_META[n.kind].color}77`, color: KIND_META[n.kind].color, boxShadow: active === n.id ? "0 0 28px rgba(224,169,62,0.65)" : undefined }}
            onClick={() => clickNode(n.id)}
            onPointerDown={(e) => { dragRef.current = { id: n.id, dx: e.clientX, dy: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
            onPointerMove={(e) => {
              const d = dragRef.current; const board = boardRef.current; if (!d || d.id !== n.id || !board) return;
              const r = board.getBoundingClientRect();
              const nx = Math.max(5, Math.min(95, n.x + ((e.clientX - d.dx) / r.width) * 100));
              const ny = Math.max(8, Math.min(92, n.y + ((e.clientY - d.dy) / r.height) * 100));
              dragRef.current = { id: n.id, dx: e.clientX, dy: e.clientY };
              setNodes((all) => all.map((m) => (m.id === n.id ? { ...m, x: nx, y: ny } : m)));
            }}
            onPointerUp={() => { dragRef.current = null; }}>
            {KIND_META[n.kind].emoji} {n.kind}
          </button>
        ))}
        <p className="absolute bottom-3 left-4 font-mono text-[10.5px] text-white/40">{selected ? "Now click a second node to wire them →" : `${nodes.length} nodes · ${edges.length} edges`}</p>
      </div>
      {log.length > 0 && (
        <div data-testid="sandbox-log" aria-live="polite" className="mt-4 rounded-2xl bg-black/70 px-5 py-4 font-mono text-[13px] leading-[1.9] text-[#8FE3D4]">
          {log.map((l, i) => <p key={i}>{l}</p>)}
        </div>
      )}
    </div>
  );
}

/* ===== Universe star map (pan / zoom) ===== */
function UniverseMap() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [sel, setSel] = useState<string>("Drag to pan · scroll or pinch buttons to zoom · click a star-system to inspect it.");
  const reduce = useReducedMotion();
  const nodes = useRef<{ name: string; info: string; x: number; y: number; r: number; color: string }[]>([]);
  if (nodes.current.length === 0) {
    const flag = projects.map((p, i) => ({
      name: p.name, info: `${p.name} — ${p.badge}. ${p.summary}`,
      x: Math.cos(i * 1.7) * 190, y: Math.sin(i * 1.7) * 130, r: 9, color: "#E0A93E",
    }));
    const uni = universe.map((u, i) => ({
      name: u.name, info: `${u.name} (${u.category}) — ${u.summary}`,
      x: Math.cos(i * 2.4 + 0.6) * (300 + (i % 3) * 70), y: Math.sin(i * 2.4 + 0.6) * (210 + (i % 3) * 48), r: 5.5, color: u.hue,
    }));
    nodes.current = [{ name: "FARHAN", info: "FARHAN — ML Systems Engineer, Bengaluru. The gravity well everything orbits.", x: 0, y: 0, r: 14, color: "#FFFFFF" }, ...flag, ...uni];
  }
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const W = 900, H = 460; canvas.width = W; canvas.height = H;
    let raf = 0; let t = 0;
    const stars = Array.from({ length: 170 }, (_, i) => ({ x: ((i * 137.5) % W) - W / 2, y: ((i * 89.3) % H) - H / 2, r: (i % 3) * 0.5 + 0.4 }));
    const draw = () => {
      t += 0.008;
      ctx.fillStyle = "#04040a"; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2 + view.x, H / 2 + view.y); ctx.scale(view.k, view.k);
      for (const s of stars) { ctx.beginPath(); ctx.arc(s.x * 1.6, s.y * 1.6, s.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.5)"; ctx.fill(); }
      ctx.strokeStyle = "rgba(224,169,62,0.14)";
      for (const n of nodes.current.slice(1)) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(n.x, n.y); ctx.stroke(); }
      for (const n of nodes.current) {
        const pulse = reduce ? 0 : Math.sin(t * 3 + n.x) * 1.6;
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * 3.4);
        grad.addColorStop(0, n.color); grad.addColorStop(1, "transparent");
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 3.4 + pulse, 0, Math.PI * 2); ctx.fillStyle = grad; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fillStyle = n.color; ctx.fill();
        ctx.font = `${n.r > 8 ? 13 : 10.5}px ui-monospace, monospace`; ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.fillText(n.name, n.x, n.y - n.r - 7);
      }
      ctx.restore();
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [view, reduce]);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const pick = (e: React.PointerEvent) => {
    const canvas = ref.current; if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 900; const py = ((e.clientY - r.top) / r.height) * 460;
    const wx = (px - 450 - view.x) / view.k; const wy = (py - 230 - view.y) / view.k;
    let best: (typeof nodes.current)[number] | null = null; let bd = 42 / view.k;
    for (const n of nodes.current) { const d = Math.hypot(n.x - wx, n.y - wy); if (d < bd) { bd = d; best = n; } }
    if (best) setSel(best.info);
  };
  return (
    <div className={`${card} xl:col-span-2`} data-testid="universe-map">
      <p className={kicker}>🌌 Universe map</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Every project is a star system</h3>
      <div className="relative mt-5 overflow-hidden rounded-[24px] border border-white/12">
        <canvas ref={ref} data-testid="universe-canvas" aria-label="Zoomable star map of projects — drag to pan, click a project star"
          className="aspect-[900/460] w-full cursor-grab touch-none active:cursor-grabbing"
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => {
            const d = drag.current; if (!d) return;
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
            drag.current = { x: e.clientX, y: e.clientY, moved: d.moved };
            setView((v) => ({ ...v, x: v.x + dx * 1.4, y: v.y + dy * 1.4 }));
          }}
          onPointerUp={(e) => { if (drag.current && !drag.current.moved) pick(e); drag.current = null; }}
          onWheel={(e) => setView((v) => ({ ...v, k: Math.max(0.45, Math.min(2.6, v.k * (e.deltaY < 0 ? 1.12 : 0.89))) }))} />
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button onClick={() => setView((v) => ({ ...v, k: Math.min(2.6, v.k * 1.25) }))} data-testid="universe-zoom-in" aria-label="Zoom in" className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/70 text-white transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><ZoomIn size={15} aria-hidden /></button>
          <button onClick={() => setView((v) => ({ ...v, k: Math.max(0.45, v.k * 0.8) }))} data-testid="universe-zoom-out" aria-label="Zoom out" className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/70 text-white transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><ZoomOut size={15} aria-hidden /></button>
          <button onClick={() => setView({ x: 0, y: 0, k: 1 })} data-testid="universe-reset" aria-label="Reset view" className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/70 text-white transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><RotateCcw size={15} aria-hidden /></button>
        </div>
        <p className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1 font-mono text-[10.5px] tabular-nums text-white/70" data-testid="universe-zoom-level">{Math.round(view.k * 100)}%</p>
      </div>
      <p data-testid="universe-info" aria-live="polite" className="mt-4 rounded-2xl border border-white/10 bg-black/50 px-4 py-3 text-[14px] leading-relaxed text-white/82">{sel}</p>
    </div>
  );
}

/* ===== Secret lore artifacts ===== */
const LORE = [
  { id: "seismic", glyph: "🌍", title: "Lore I — The Seismic Archive", body: "At NIT Calicut, 16,694 seismic records taught a Temporal Fusion Transformer to beat XGBoost and KNN by 22%. The lesson that stuck: sequence models earn their keep when the data actually has a memory." },
  { id: "null", glyph: "🚫", title: "Lore II — The NULL Doctrine", body: "In Twiggy Genie, a dish with unknown allergen data is excluded, never assumed safe. Fail-closed is a worldview: when the system doesn't know, it must not gamble with someone's health — or money." },
  { id: "vram", glyph: "🎛️", title: "Lore III — 4 GB of Truth", body: "ClipForge was designed on an RTX 2050 with 4 GB VRAM. Sequential model loading and CPU fallback weren't optimizations — they were the architecture. Constraints are the best design tool ever invented." },
];
function SecretLore() {
  const [open, setOpen] = useState<(typeof LORE)[number] | null>(null);
  const [found, setFound] = useState<string[]>([]);
  useEffect(() => { try { setFound(JSON.parse(localStorage.getItem("farhanos-lore") ?? "[]") as string[]); } catch {} }, []);
  const reveal = (l: (typeof LORE)[number]) => {
    setOpen(l);
    if (!found.includes(l.id)) {
      const next = [...found, l.id]; setFound(next);
      try { localStorage.setItem("farhanos-lore", JSON.stringify(next)); } catch {}
      if (next.length === LORE.length) unlockQuest("speedrun");
    }
  };
  return (
    <div className={`${card} relative overflow-hidden`} data-testid="secret-lore">
      <p className={kicker}>🔮 Secret levels</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Three artifacts. Three truths.</h3>
      <p className="mt-2 text-[14px] text-white/60">Faint artifacts are hidden in this chamber. Find and click all three to unlock the lore — {found.length}/3 found.</p>
      <div className="relative mt-6 h-44 rounded-[22px] border border-dashed border-white/15 bg-black/50">
        {LORE.map((l, i) => (
          <button key={l.id} onClick={() => reveal(l)} data-testid={`lore-artifact-${l.id}`}
            aria-label={`Hidden artifact ${i + 1}${found.includes(l.id) ? " (found)" : ""}`}
            className="absolute grid h-12 w-12 place-items-center rounded-full text-2xl transition hover:scale-125"
            style={{
              left: `${[12, 52, 84][i]}%`, top: `${[58, 16, 62][i]}%`,
              opacity: found.includes(l.id) ? 1 : 0.28,
              filter: found.includes(l.id) ? "drop-shadow(0 0 12px rgba(224,169,62,0.8))" : "grayscale(0.6)",
            }}>{l.glyph}</button>
        ))}
        <p aria-hidden className="absolute bottom-3 left-0 right-0 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-white/30">the chamber remembers</p>
      </div>
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} className="fixed inset-0 z-[84] bg-black/75 backdrop-blur-sm" aria-hidden />
            <motion.div initial={{ y: 40, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 40, opacity: 0, scale: 0.96 }}
              role="dialog" aria-modal="true" aria-label={open.title} data-testid="lore-modal"
              className="fixed left-1/2 top-1/2 z-[85] w-[min(520px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border border-[#E0A93E]/45 bg-[#101010]/97 p-8 backdrop-blur-xl">
              <button onClick={() => setOpen(null)} aria-label="Close lore" data-testid="lore-close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/20 transition hover:border-[#E0A93E] hover:text-[#E0A93E]"><X size={15} aria-hidden /></button>
              <p className="text-5xl" aria-hidden>{open.glyph}</p>
              <h4 className="mt-4 font-display text-3xl italic">{open.title}</h4>
              <p className="mt-3 leading-[1.8] text-white/75">{open.body}</p>
              <p className="mt-5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#E0A93E]"><Sparkles size={13} aria-hidden /> Artifact {found.length}/3 recovered</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Round5Section() {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <RealityControls />
      <CloneArena />
      <SecretLore />
      <AgentSandbox />
      <UniverseMap />
    </div>
  );
}
