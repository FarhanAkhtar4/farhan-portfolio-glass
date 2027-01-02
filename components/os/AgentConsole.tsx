"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Bot, Download, Mail, Mic, Send, Sparkles, TerminalSquare, Volume2, VolumeX, Waypoints, ArrowUpRight } from "lucide-react";
import { profile, projects } from "@/data/portfolio";
import { universe, certs } from "@/data/universe";
import { copyText } from "../shared";
import { useShell } from "../SiteShell";

type ActionBtn = { label: string; run: () => void };
type Msg = { role: "user" | "agent"; text: string; actions?: ActionBtn[] };

const SUGGESTED = ["Why hire Farhan?", "Show flagship projects", "Explain Twiggy guardrails", "Experience", "Contact"];

export default function AgentConsole() {
  const { openProject, toast } = useShell();
  const [tab, setTab] = useState<"agent" | "graph" | "terminal">("agent");
  const reduce = useReducedMotion();

  const download = () => {
    const a = document.createElement("a");
    a.href = profile.resumePath; a.download = "Farhan_Akhtar_Makandar_Resume.pdf";
    document.body.appendChild(a); a.click(); a.remove();
  };
  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };
  const openById = (id: string) => { const p = projects.find((x) => x.id === id); if (p) openProject(p); };
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  /* ---------- retrieval brain (client-side, over real portfolio data) ---------- */
  const answerFor = (qRaw: string): Msg => {
    const q = qRaw.toLowerCase();
    const has = (...ws: string[]) => ws.some((w) => q.includes(w));
    if (has("twiggy", "guardrail", "mcp", "food"))
      return { role: "agent", text: "Twiggy Genie is Farhan's live MCP food-ordering agent (AccioJob India AI Open R2). The model proposes — deterministic code disposes: fail-closed SQL predicates exclude NULL allergen data, enforce the veg/jain/eggetarian/nonveg hierarchy, block closed restaurants, and require a single-use confirmation_id with optimistic cart_version locking (second confirmation above ₹2,000). 8 tools behind Bearer JWT on a stateless Streamable HTTP /mcp server. 91/91 pytest tests passing.",
        actions: [{ label: "Open Twiggy case study", run: () => openById("twiggy-genie") }, { label: "Live demo ↗", run: () => window.open("https://twiggy-genie-peach.vercel.app", "_blank") }] };
    if (has("clipforge", "video", "shorts", "clip"))
      return { role: "agent", text: "ClipForge AI (Live · v0.1) turns long videos into 9:16 captioned shorts with a hybrid split: Next.js + FastAPI + PostgreSQL + Redis cloud control plane, outbound-only local agent (Faster-Whisper, Ollama, OpenCV, MediaPipe, FFmpeg). Built around an RTX 2050 4 GB VRAM constraint — sequential model loading, graceful CPU fallback. Note: free-tier Render, first API request after idle may take ~30–60s to wake.",
        actions: [{ label: "Open ClipForge case study", run: () => openById("clipforge") }, { label: "Live demo ↗", run: () => window.open("https://clipforge-web-orcin.vercel.app/", "_blank") }] };
    if (has("seismic", "tft", "transformer", "nit", "research"))
      return { role: "agent", text: "At NIT Calicut (Research Intern, Aug–Dec 2025) Farhan modeled seismic time-series with a Temporal Fusion Transformer — a 22% accuracy gain over XGBoost and KNN across 16,694 records. ML Systems, Deep Learning, Agentic AI & RAG.",
        actions: [{ label: "See project universe", run: () => scrollTo("universe") }] };
    if (has("flagship", "best", "project", "built", "work", "show"))
      return { role: "agent", text: "Flagships: Twiggy Genie (live MCP agent, 91/91 tests), ClipForge AI (Live · v0.1 hybrid video SaaS), Seismic TFT (22% over XGBoost/KNN), AgentOS (5 workflow modules, 12 REST APIs), GitDeploy AI and the 3D Portfolio. 13+ projects total — explore the universe below.",
        actions: [{ label: "Twiggy Genie", run: () => openById("twiggy-genie") }, { label: "ClipForge AI", run: () => openById("clipforge") }, { label: "All projects", run: () => scrollTo("universe") }] };
    if (has("hire", "why", "strength", "good"))
      return { role: "agent", text: "Because he ships systems, not demos: two live products (Twiggy Genie, ClipForge AI), research at NIT Calicut with a measured 22% gain, an AI/ML & GenAI internship at Learner's Byte / ExpertPedia, 13+ projects across deep learning, agentic AI and SaaS, and certifications from NVIDIA, IBM, AWS and Oracle. Immediately available, based in Bengaluru, open to AI/ML, GenAI, Python SDE and related roles.",
        actions: [{ label: "Download resume", run: download }, { label: "Copy email", run: copyEmail }] };
    if (has("experience", "intern", "job", "education", "degree", "college"))
      return { role: "agent", text: "AI/ML & Generative AI Intern at Learner's Byte / ExpertPedia (Feb–May 2026). Research Intern at NIT Calicut (Aug–Dec 2025). B.E. Artificial Intelligence & Machine Learning, Yenepoya Institute of Technology (YIT) / VTU, 2022–26.",
        actions: [{ label: "Full timeline", run: () => scrollTo("experience") }, { label: "Resume", run: () => { window.location.href = "/resume"; } }] };
    if (has("skill", "stack", "tech", "tool", "language"))
      return { role: "agent", text: "Core: PyTorch, Transformers, RAG pipelines, LangChain/LangGraph, MCP, Agentic AI. Backend: Python, FastAPI, PostgreSQL, Redis. Frontend: Next.js, TypeScript. Data: Pandas, NumPy, Scikit-learn, XGBoost. Cloud: AWS, Cloudflare, Vercel. Tap any skill in the constellation below to filter matching projects.",
        actions: [{ label: "Skill constellation", run: () => scrollTo("stack") }] };
    if (has("cert", "nvidia", "aws", "ibm", "oracle"))
      return { role: "agent", text: `Certifications include NVIDIA Building RAG Agents with LLMs, IBM Python for Data Science / ML / Deep Learning / GPU acceleration, AWS Generative AI Essentials + Prompt Engineering, Oracle OCI 2025 AI Foundations Associate, Accenture Data Analytics Simulation and IIT Bombay HTML Training (${certs.length} listed).`,
        actions: [{ label: "Certifications wall", run: () => scrollTo("certs") }] };
    if (has("contact", "email", "phone", "reach", "linkedin", "github", "hugging"))
      return { role: "agent", text: `Email ${profile.email} · Phone ${profile.phone} · Bengaluru, Karnataka, India. GitHub @FarhanAkhtar4, LinkedIn, and HuggingFace @FarhanAkhtar11.`,
        actions: [{ label: "Copy email", run: copyEmail }, { label: "GitHub ↗", run: () => window.open(profile.links.github, "_blank") }, { label: "HuggingFace ↗", run: () => window.open("https://huggingface.co/FarhanAkhtar11", "_blank") }] };
    if (has("resume", "cv", "download"))
      return { role: "agent", text: "Here you go — the PDF, plus an interactive resume page with print-ready A4 output.",
        actions: [{ label: "Download PDF", run: download }, { label: "Open /resume", run: () => { window.location.href = "/resume"; } }] };
    if (has("pacecheck", "linter"))
      return { role: "agent", text: "PaceCheck is a pre-edit structural linter for talking-head Shorts (V1 Architecture): flags silences >300ms and visual static >3s, Whisper transcripts, exports JSON or Premiere Pro XML. Deliberately not an editor.",
        actions: [{ label: "Open PaceCheck", run: () => openById("pacecheck") }] };
    if (has("agentos", "multi-agent", "multi agent"))
      return { role: "agent", text: "AgentOS is a multi-agent SaaS platform: 5 specialized workflow modules (research, code generation, analysis, planning, execution) behind 12 REST APIs, Python + FastAPI + LangGraph.",
        actions: [{ label: "Open AgentOS", run: () => openById("agentos") }] };
    if (has("hello", "hi", "hey", "who"))
      return { role: "agent", text: "I'm Farhan's interactive portfolio agent — I retrieve answers from his real project, experience and certification data (no fake LLM, no invented metrics). Ask me about flagships, guardrails, experience, skills or contact.",
        actions: [{ label: "Why hire Farhan?", run: () => ask("Why hire Farhan?") }] };
    // fuzzy project-name retrieval
    const hit = universe.find((u) => q.includes(u.name.toLowerCase().split(" ")[0]) && u.name.length > 3);
    if (hit) return { role: "agent", text: `${hit.name} (${hit.category}): ${hit.summary}`, actions: [{ label: "See in universe", run: () => scrollTo("universe") }] };
    return { role: "agent", text: "I retrieve from Farhan's verified portfolio data. Try: flagship projects, Twiggy guardrails, ClipForge, seismic research, experience, skills, certifications, or contact.",
      actions: [{ label: "Show flagship projects", run: () => ask("Show flagship projects") }] };
  };

  /* ---------- chat state with streaming typewriter ---------- */
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "agent", text: "System online. I'm Farhan's portfolio agent — ask me anything, or tap a prompt. Every answer is retrieved from his real work." }]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [speak, setSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceIn, setVoiceIn] = useState(false);
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setVoiceIn(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  const speakText = (text: string) => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.04;
      window.speechSynthesis.speak(u);
    } catch { /* speech unavailable */ }
  };
  const listen = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void };
      webkitSpeechRecognition?: new () => { lang: string; interimResults: boolean; onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void };
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-IN"; rec.interimResults = false;
    setListening(true);
    rec.onresult = (e) => { const t = e.results[0][0].transcript; setListening(false); ask(t); };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    try { rec.start(); } catch { setListening(false); }
  };
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduce ? "auto" : "smooth" }); }, [msgs, reduce]);

  const ask = (raw: string) => {
    const q = raw.trim(); if (!q || streaming) return;
    const full = answerFor(q);
    setMsgs((m) => [...m, { role: "user", text: q }, { role: "agent", text: "" }]);
    setInput("");
    if (speak) speakText(full.text);
    if (reduce) { setMsgs((m) => [...m.slice(0, -1), full]); return; }
    setStreaming(true);
    let i = 0;
    const step = () => {
      i = Math.min(full.text.length, i + 4);
      const partial = full.text.slice(0, i);
      setMsgs((m) => [...m.slice(0, -1), { role: "agent", text: partial, actions: i >= full.text.length ? full.actions : undefined }]);
      if (i < full.text.length) setTimeout(step, 14); else setStreaming(false);
    };
    setTimeout(step, 220);
  };

  /* ---------- neural graph ---------- */
  const nodes = useMemo(() => [
    { id: "core", label: "FARHAN", x: 50, y: 50, r: 30, kind: "core" },
    { id: "twiggy-genie", label: "Twiggy Genie", x: 16, y: 18, r: 17, kind: "project" },
    { id: "clipforge", label: "ClipForge", x: 84, y: 16, r: 16, kind: "project" },
    { id: "seismic", label: "Seismic TFT", x: 13, y: 78, r: 16, kind: "project" },
    { id: "agentos", label: "AgentOS", x: 86, y: 80, r: 15, kind: "project" },
    { id: "rag", label: "RAG", x: 32, y: 38, r: 11, kind: "skill" },
    { id: "pytorch", label: "PyTorch", x: 30, y: 66, r: 11, kind: "skill" },
    { id: "mcp", label: "MCP", x: 68, y: 36, r: 11, kind: "skill" },
    { id: "fastapi", label: "FastAPI", x: 70, y: 64, r: 11, kind: "skill" },
    { id: "nextjs", label: "Next.js", x: 50, y: 14, r: 11, kind: "skill" },
    { id: "transformers", label: "Transformers", x: 50, y: 88, r: 11, kind: "skill" },
  ], []);
  const edges: [string, string][] = [["core","twiggy-genie"],["core","clipforge"],["core","seismic"],["core","agentos"],["twiggy-genie","mcp"],["twiggy-genie","fastapi"],["twiggy-genie","rag"],["clipforge","nextjs"],["clipforge","fastapi"],["seismic","pytorch"],["seismic","transformers"],["agentos","rag"],["rag","mcp"],["pytorch","transformers"],["nextjs","fastapi"],["core","rag"],["core","mcp"]];
  const [sel, setSel] = useState("core");
  const nodeById = (id: string) => nodes.find((n) => n.id === id)!;
  const selInfo: Record<string, string> = {
    core: "Farhan Akhtar Makandar — ML Systems Engineer. Agentic AI · Deep Learning · Transformers. Click any node to trace its connections.",
    "twiggy-genie": "Live MCP food-ordering agent — fail-closed SQL guardrails, 8 tools, 91/91 tests.",
    clipforge: "Live · v0.1 — hybrid cloud-local video SaaS, 9:16 captioned shorts.",
    seismic: "Temporal Fusion Transformer — 22% over XGBoost/KNN, 16,694 records, NIT Calicut.",
    agentos: "Multi-agent SaaS — 5 workflow modules, 12 REST APIs.",
    rag: "RAG pipelines: retrieval → reasoning → generation with vector databases.",
    pytorch: "PyTorch — deep learning, TFT, SAINT, CNN/LSTM/GANs.",
    mcp: "MCP 1.30.0 — stateless Streamable HTTP tool servers with Bearer JWT.",
    fastapi: "FastAPI — production Python APIs behind every flagship.",
    nextjs: "Next.js + TypeScript — SSE-streaming full-stack frontends.",
    transformers: "Transformers — Temporal Fusion, attention mechanisms, fine-tuning.",
  };
  const clickNode = (id: string) => {
    setSel(id);
    if (["twiggy-genie", "clipforge", "agentos"].includes(id)) setTimeout(() => openById(id), 450);
  };

  /* ---------- terminal ---------- */
  const [term, setTerm] = useState<string[]>(["farhan.os v3.0 — type 'help' to begin"]);
  const [termInput, setTermInput] = useState("");
  const runTerm = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const out: string[] = [`$ ${raw}`];
    if (cmd === "help") out.push("commands: whoami · projects · skills · experience · contact · resume · clear");
    else if (cmd === "whoami") out.push("Farhan Akhtar Makandar — ML Systems Engineer, Bengaluru. Agentic AI · Deep Learning · Transformers.");
    else if (cmd === "projects") out.push("Twiggy Genie [LIVE] · ClipForge AI [Live v0.1] · Seismic TFT [+22%] · AgentOS · SAINT · Agentic RAG · NEET Prep AI · GitDeploy AI · Runway Report · Account Tally Pro · WedPlan Pro · Placement Engine · TalentScout AI · 3D Portfolio · PaceCheck");
    else if (cmd === "skills") out.push("PyTorch · Transformers · RAG · LangChain/LangGraph · MCP · FastAPI · Next.js · TypeScript · PostgreSQL · AWS · Cloudflare");
    else if (cmd === "experience") out.push("Learner's Byte / ExpertPedia — AI/ML & GenAI Intern (Feb–May 2026) | NIT Calicut — Research Intern (Aug–Dec 2025) | B.E. AI & ML, YIT/VTU 2022–26");
    else if (cmd === "contact") out.push(`${profile.email} · ${profile.phone} · github.com/FarhanAkhtar4 · huggingface.co/FarhanAkhtar11`);
    else if (cmd === "resume") { out.push("downloading Farhan_Akhtar_Makandar_Resume.pdf …"); download(); }
    else if (cmd === "clear") { setTerm([]); setTermInput(""); return; }
    else if (cmd) out.push(`unknown command: ${cmd} — try 'help'`);
    setTerm((t) => [...t, ...out]); setTermInput("");
  };

  const TABS = [
    { id: "agent" as const, label: "Ask the Agent", icon: Bot },
    { id: "graph" as const, label: "Neural Graph", icon: Waypoints },
    { id: "terminal" as const, label: "Terminal", icon: TerminalSquare },
  ];

  return (
    <div className="relative overflow-hidden rounded-[26px] border border-white/12 bg-black/55 shadow-[0_30px_90px_rgba(7,51,47,0.55)] backdrop-blur-xl">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-[#17806F]" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-[#0E5A52]" aria-hidden /><span className="h-2.5 w-2.5 rounded-full bg-[#17806F]" aria-hidden />
        <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/50">farhan.os — agent console</span>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#0E5A52]"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#17806F]" aria-hidden /> online</span>
      </div>
      <div className="flex gap-1.5 px-3 pt-3" role="tablist" aria-label="Console mode">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} data-testid={`console-tab-${t.id}`} onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${tab === t.id ? "bg-[#E9A319] text-black" : "border border-white/15 text-white/65 hover:text-white"}`}>
            <t.icon size={14} aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === "agent" && (
          <motion.div key="agent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <div ref={scrollRef} className="h-[300px] space-y-3 overflow-y-auto px-4 py-4" data-testid="agent-messages" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className={m.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-md bg-[#0E5A52] px-4 py-2.5 text-[14px] font-medium leading-relaxed text-[#F7EFDC]"
                    : "max-w-[92%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3 text-[14px] leading-[1.65] text-white/85"}>
                    {m.role === "agent" && <p className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#0E5A52]"><Sparkles size={11} aria-hidden /> farhan.agent</p>}
                    <p data-testid={m.role === "agent" && i === msgs.length - 1 ? "agent-answer" : undefined}>{m.text}{streaming && i === msgs.length - 1 && m.role === "agent" ? "▍" : ""}</p>
                    {m.actions && (
                      <span className="mt-2.5 flex flex-wrap gap-2">
                        {m.actions.map((a) => (
                          <button key={a.label} onClick={a.run} className="inline-flex items-center gap-1 rounded-full border border-[#0E5A52]/50 px-3 py-1 text-[12.5px] font-medium text-[#0E5A52] transition hover:bg-[#E9A319] hover:text-black">
                            {a.label} <ArrowUpRight size={12} aria-hidden />
                          </button>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {SUGGESTED.map((s) => (
                <button key={s} data-testid={`agent-prompt-${s.toLowerCase().replace(/[^a-z]+/g, "-")}`} onClick={() => ask(s)}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-[12.5px] text-white/70 transition hover:border-[#0E5A52] hover:text-[#0E5A52]">{s}</button>
              ))}
            </div>
            <form className="flex items-center gap-2 border-t border-white/10 px-3 py-3" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
              <input value={input} onChange={(e) => setInput(e.target.value)} data-testid="agent-input"
                placeholder="Ask about projects, skills, experience…" aria-label="Ask Farhan's agent"
                className="min-w-0 flex-1 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#0E5A52]/60 focus:outline-none" />
              {voiceIn && (
                <button type="button" onClick={listen} data-testid="agent-mic" aria-label="Ask by voice" aria-pressed={listening}
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition hover:scale-105 active:scale-95 ${listening ? "animate-pulse border-[#0E5A52] bg-[#0E5A52]/20 text-[#0E5A52]" : "border-white/20 text-white/75 hover:border-[#0E5A52] hover:text-[#0E5A52]"}`}>
                  <Mic size={16} aria-hidden />
                </button>
              )}
              <button type="button" data-testid="agent-speak-toggle" aria-pressed={speak} aria-label="Toggle spoken answers"
                onClick={() => { const next = !speak; setSpeak(next); if (!next) { try { window.speechSynthesis.cancel(); } catch { /* noop */ } } }}
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition hover:scale-105 active:scale-95 ${speak ? "border-[#0E5A52] bg-[#0E5A52]/15 text-[#0E5A52]" : "border-white/20 text-white/75 hover:border-[#0E5A52] hover:text-[#0E5A52]"}`}>
                {speak ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
              </button>
              <button type="submit" aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E9A319] text-black transition hover:scale-105 active:scale-95"><Send size={16} aria-hidden /></button>
            </form>
            <p className="px-4 pb-3 font-mono text-[10px] text-white/35">Interactive portfolio agent — client-side retrieval over verified data. Not a hosted LLM.</p>
          </motion.div>
        )}

        {tab === "graph" && (
          <motion.div key="graph" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="px-4 py-4">
            <svg viewBox="0 0 100 100" className="h-[300px] w-full" role="group" aria-label="Neural graph of projects and skills">
              {edges.map(([a, b]) => {
                const A = nodeById(a), B = nodeById(b);
                const hot = sel === a || sel === b;
                return <line key={`${a}-${b}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
                  stroke={hot ? "#0E5A52" : "rgba(247,239,220,0.13)"} strokeWidth={hot ? 0.55 : 0.3}
                  style={{ transition: "stroke .3s" }} />;
              })}
              {nodes.map((n) => (
                <g key={n.id} data-testid={`graph-node-${n.id}`} onClick={() => clickNode(n.id)} className="cursor-pointer" role="button" aria-label={n.label}>
                  <circle cx={n.x} cy={n.y} r={n.r / 4.2} fill={sel === n.id ? "#0E5A52" : n.kind === "core" ? "#F7EFDC" : "rgba(247,239,220,0.14)"}
                    stroke={sel === n.id ? "#0E5A52" : "rgba(247,239,220,0.4)"} strokeWidth={0.35} style={{ transition: "fill .3s" }} />
                  {sel === n.id && <circle cx={n.x} cy={n.y} r={n.r / 4.2 + 1.6} fill="none" stroke="#0E5A52" strokeWidth={0.3} opacity={0.6}>
                    {!reduce && <animate attributeName="r" values={`${n.r / 4.2 + 0.8};${n.r / 4.2 + 2.6}`} dur="1.6s" repeatCount="indefinite" />}
                    {!reduce && <animate attributeName="opacity" values="0.7;0" dur="1.6s" repeatCount="indefinite" />}
                  </circle>}
                  <text x={n.x} y={n.y + n.r / 4.2 + 3.4} textAnchor="middle" fontSize={n.kind === "core" ? 3.4 : 2.7}
                    fill={sel === n.id ? "#0E5A52" : "rgba(247,239,220,0.72)"} fontFamily="monospace" fontWeight={n.kind === "core" ? 700 : 400}>{n.label}</text>
                </g>
              ))}
            </svg>
            <p data-testid="graph-info" className="min-h-[44px] rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-[13.5px] leading-relaxed text-white/80">{selInfo[sel]}</p>
          </motion.div>
        )}

        {tab === "terminal" && (
          <motion.div key="terminal" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="px-4 py-4">
            <div className="h-[300px] overflow-y-auto rounded-2xl border border-white/10 bg-black/70 p-4 font-mono text-[13px] leading-[1.75] text-[#17806F]" data-testid="terminal-output">
              {term.map((l, i) => <p key={i} className="whitespace-pre-wrap break-words">{l}</p>)}
              <form className="mt-1 flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); runTerm(termInput); }}>
                <span aria-hidden className="text-[#0E5A52]">farhan@os:~$</span>
                <input value={termInput} onChange={(e) => setTermInput(e.target.value)} data-testid="terminal-input"
                  aria-label="Terminal command" placeholder="help" autoComplete="off" spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent text-[#F7EFDC] placeholder:text-white/25 focus:outline-none" />
              </form>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["help", "whoami", "projects", "skills", "contact"].map((c) => (
                <button key={c} data-testid={`term-cmd-${c}`} onClick={() => runTerm(c)}
                  className="rounded-full border border-white/15 px-3 py-1 font-mono text-[12px] text-white/65 transition hover:border-[#0E5A52] hover:text-[#0E5A52]">{c}</button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex flex-wrap gap-2 border-t border-white/10 px-4 py-3">
        <button onClick={download} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black transition hover:bg-[#E9A319]"><Download size={14} aria-hidden /> Resume PDF</button>
        <button onClick={copyEmail} className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-[13px] text-white/80 transition hover:border-[#0E5A52] hover:text-[#0E5A52]"><Mail size={14} aria-hidden /> {profile.email}</button>
      </div>
    </div>
  );
}
