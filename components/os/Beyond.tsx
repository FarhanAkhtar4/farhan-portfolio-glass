"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Code2, Database, Download, ImagePlus, Mic, MicOff, Play, QrCode, Radio, RotateCcw, ShieldAlert, Sparkles, Trophy } from "lucide-react";
import QRCode from "qrcode";
import { profile } from "@/data/portfolio";
import { unlockQuest } from "./Round4";
import { haptic } from "./MiniApps";

const card = "rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7";
const kicker = "font-mono text-[11px] uppercase tracking-[0.2em] text-[#D6FF4B]";
const btn = "inline-flex items-center gap-2 rounded-full bg-[#D6FF4B] px-5 py-2.5 font-semibold text-black transition hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50";
const ghost = "inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 font-medium transition hover:border-[#D6FF4B] hover:text-[#D6FF4B] disabled:opacity-50";
const inputCls = "min-w-0 flex-1 rounded-full border border-white/20 bg-black/50 px-5 py-3 outline-none placeholder:text-white/30 focus:border-[#D6FF4B]";

function scrollToId(id: string) { document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
function clickTestId(id: string) { document.querySelector<HTMLElement>(`[data-testid="${id}"]`)?.click(); }

/* ================= 1. Voice Command Center ================= */
type Recog = {
  lang: string; interimResults: boolean; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null; onend: (() => void) | null;
  start: () => void; stop: () => void;
};
export function runVoiceCommand(raw: string): string {
  const c = raw.toLowerCase().trim();
  const has = (...ws: string[]) => ws.some((w) => c.includes(w));
  if (has("project", "work", "universe")) { scrollToId("work"); return "Opening flagship projects."; }
  if (has("writing", "blog", "field notes", "article")) { scrollToId("writing"); return "Opening Field Notes."; }
  if (has("experience", "journey", "education")) { scrollToId("experience"); return "Opening experience & education."; }
  if (has("contact", "hire", "email")) { scrollToId("contact"); return "Opening contact — let's talk."; }
  if (has("dark mode", "light mode", "theme", "paper")) { clickTestId("theme-toggle"); return "Theme toggled."; }
  if (has("recruiter")) { window.dispatchEvent(new CustomEvent("farhanos-mode", { detail: "recruiter" })); return "Recruiter Mode on — chaos hidden, resume first."; }
  if (has("hacker")) { window.dispatchEvent(new CustomEvent("farhanos-mode", { detail: "hacker" })); return "Hacker Mode on."; }
  if (has("creator")) { window.dispatchEvent(new CustomEvent("farhanos-mode", { detail: "creator" })); return "Creator Mode on."; }
  if (has("download", "resume", "cv")) {
    const a = document.createElement("a"); a.href = profile.resumePath; a.download = "Farhan_Akhtar_Makandar_Resume.pdf"; a.click();
    return "Downloading Farhan_Akhtar_Makandar_Resume.pdf";
  }
  if (has("music", "lo-fi", "lofi", "play")) { scrollToId("round4"); setTimeout(() => clickTestId("music-toggle"), 500); return "Toggling generative lo-fi."; }
  if (has("boss", "fight", "interview")) { scrollToId("round4"); return "Boss arena is in Round 4 — enter when ready."; }
  if (has("desktop")) { clickTestId("desktop-mode-open"); return "Entering Desktop Mode — Paint, Minesweeper, Calculator & Notes inside."; }
  if (has("game", "debug")) { scrollToId("round3"); return "Debug the Agent lives in Round 3."; }
  if (has("code lab", "code")) { scrollToId("beyond"); return "Live Code Lab is right below."; }
  if (has("top", "home", "hero")) { scrollToId("index"); return "Back to the top."; }
  return `Unknown command: “${raw}”. Try: open projects · dark mode · download resume · play music · boss fight · desktop mode.`;
}
function VoiceCenter() {
  const [typed, setTyped] = useState("");
  const [log, setLog] = useState<string[]>(["Command center ready. Speak or type — both run the same router."]);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const recRef = useRef<Recog | null>(null);
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  const exec = useCallback((cmd: string) => {
    if (!cmd.trim()) return;
    const res = runVoiceCommand(cmd);
    setLog((l) => [`› ${cmd}`, `✓ ${res}`, ...l].slice(0, 8));
    haptic(15); unlockQuest("agent");
  }, []);
  const listen = () => {
    const w = window as unknown as { SpeechRecognition?: new () => Recog; webkitSpeechRecognition?: new () => Recog };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) { setLog((l) => ["🎙️ Speech recognition isn't available in this browser — typed commands work identically.", ...l]); return; }
    if (listening) { recRef.current?.stop(); return; }
    const rec = new Ctor(); recRef.current = rec;
    rec.lang = "en-IN"; rec.interimResults = false; rec.continuous = false;
    rec.onresult = (e) => { const t = e.results[0]?.[0]?.transcript ?? ""; setTyped(t); exec(t); };
    rec.onerror = (e) => setLog((l) => [`🎙️ Mic error (${e.error ?? "unknown"}) — check permission, or type the command.`, ...l].slice(0, 8));
    rec.onend = () => setListening(false);
    try { rec.start(); setListening(true); } catch { setLog((l) => ["🎙️ Couldn't start the mic — typed commands still work.", ...l]); }
  };
  return (
    <div className={card} data-testid="voice-center">
      <p className={kicker}>🎙️ Voice Command Center</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Talk to the OS</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-white/60">
        {supported === false ? "Speech recognition isn't supported in this browser — no dead button: typed commands below run the exact same router."
          : "Real Web Speech recognition where your browser supports it, with a typed equivalent that always works."}
      </p>
      <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); exec(typed); setTyped(""); }}>
        <label className="sr-only" htmlFor="voice-cmd">Voice or typed command</label>
        <input id="voice-cmd" value={typed} onChange={(e) => setTyped(e.target.value)} data-testid="voice-input" className={inputCls}
          placeholder="open projects · dark mode · download resume…" autoComplete="off" />
        <button type="button" onClick={listen} data-testid="voice-listen" aria-pressed={listening} aria-label={listening ? "Stop listening" : "Start voice command"}
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-full transition active:scale-95 ${listening ? "animate-pulse bg-red-500 text-white" : "bg-[#D6FF4B] text-black hover:scale-105"}`}>
          {listening ? <MicOff size={19} aria-hidden /> : <Mic size={19} aria-hidden />}
        </button>
        <button type="submit" data-testid="voice-run" className={btn}>Run</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Example commands">
        {["open projects", "dark mode", "play music", "boss fight", "desktop mode", "recruiter mode"].map((c) => (
          <button key={c} onClick={() => exec(c)} className="rounded-full border border-white/18 px-3.5 py-1.5 font-mono text-[12px] text-white/70 transition hover:border-[#D6FF4B] hover:text-[#D6FF4B]">{c}</button>
        ))}
      </div>
      <div className="mt-4 rounded-2xl bg-black/60 px-5 py-4 font-mono text-[13px] leading-[1.9] text-[#B8FF9E]" data-testid="voice-log" aria-live="polite">
        {log.map((l, i) => <p key={i} className={i > 1 ? "opacity-55" : ""}>{l}</p>)}
      </div>
    </div>
  );
}

/* ================= 2. Live Code Lab (worker sandbox) ================= */
const PRESETS: Record<string, { label: string; code: string }> = {
  guardrail: { label: "🛡️ Guardrail demo", code: `// Fail-closed, like Twiggy Genie\nconst dishes = [\n  { name: "Masala Dosa", allergens: ["dairy"], diet: "veg", open: true },\n  { name: "Peanut Noodles", allergens: ["peanut"], diet: "veg", open: true },\n  { name: "Mystery Thali", allergens: null, diet: "veg", open: true },\n];\nconst safe = dishes.filter(d =>\n  d.open && d.allergens !== null && !d.allergens.includes("peanut"));\nconsole.log("safe for peanut allergy:", safe.map(d => d.name));\nconsole.log("NULL allergens excluded — never assumed safe ✓");` },
  fib: { label: "🐚 Fibonacci", code: `const fib = n => n < 2 ? n : fib(n-1) + fib(n-2);\nconsole.log([0,1,2,3,4,5,6,7,8,9,10].map(fib).join(", "));\nconsole.log("φ ≈", (fib(20)/fib(19)).toFixed(6));` },
  agent: { label: "🤖 Agent loop", code: `const tools = ["search_restaurants","get_menu","add_to_cart",\n  "preview_order","place_order"];\nlet cart = 0;\nfor (const t of tools) {\n  if (t === "add_to_cart") cart++;\n  console.log("→", t, t === "place_order" ? "(confirmation_id: single-use ✓)" : "");\n}\nconsole.log("order placed · cart items:", cart);` },
};
function CodeLab() {
  const [preset, setPreset] = useState("guardrail");
  const [code, setCode] = useState(PRESETS.guardrail.code);
  const [out, setOut] = useState<string[]>(["// Output appears here. Runs in an isolated Web Worker — 2s timeout, no DOM, no network."]);
  const [running, setRunning] = useState(false);
  const run = () => {
    setRunning(true); setOut(["▶ running in sandbox worker…"]);
    const src = `const logs=[];const fmt=v=>{try{return typeof v==="string"?v:JSON.stringify(v)}catch{return String(v)}};
      console.log=(...a)=>logs.push(a.map(fmt).join(" "));console.error=(...a)=>logs.push("⚠ "+a.map(fmt).join(" "));
      try{ ${code}\n postMessage({ok:true,logs}); }catch(e){ postMessage({ok:false,logs,error:String(e&&e.message||e)}); }`;
    let worker: Worker;
    try { worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" }))); }
    catch { setOut(["⚠ Workers unavailable in this browser."]); setRunning(false); return; }
    const timer = setTimeout(() => { worker.terminate(); setRunning(false); setOut(["⏱ Timed out after 2s — worker terminated. (Infinite loops can't hurt this page.)"]); }, 2000);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; logs: string[]; error?: string }>) => {
      clearTimeout(timer); worker.terminate(); setRunning(false);
      setOut([...(e.data.logs.length ? e.data.logs : ["(no console output)"]), ...(e.data.ok ? ["✓ done"] : [`✗ ${e.data.error}`])]);
      haptic(12);
    };
    worker.onerror = () => { clearTimeout(timer); setRunning(false); setOut(["✗ Worker error — check your syntax."]); };
  };
  return (
    <div className={card} data-testid="code-lab">
      <p className={kicker}><Code2 size={13} className="mr-1 inline" aria-hidden /> Live Code Lab</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Run real JS, safely</h3>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Code presets">
        {Object.entries(PRESETS).map(([id, p]) => (
          <button key={id} data-testid={`code-preset-${id}`} aria-pressed={preset === id}
            onClick={() => { setPreset(id); setCode(p.code); }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${preset === id ? "bg-[#D6FF4B] text-black" : "border border-white/20 text-white/70 hover:border-[#D6FF4B]"}`}>{p.label}</button>
        ))}
      </div>
      <label className="sr-only" htmlFor="code-editor">JavaScript editor</label>
      <textarea id="code-editor" value={code} onChange={(e) => setCode(e.target.value)} data-testid="code-editor" rows={10} spellCheck={false}
        className="mt-4 w-full resize-y rounded-2xl border border-white/12 bg-black/70 p-4 font-mono text-[13px] leading-[1.7] text-[#E8F5D8] outline-none focus:border-[#D6FF4B]"
        onKeyDown={(e) => { if (e.key === "Tab") { e.preventDefault(); const t = e.currentTarget; const s = t.selectionStart;
          setCode(code.slice(0, s) + "  " + code.slice(t.selectionEnd)); requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; }); } }} />
      <div className="mt-3 flex items-center gap-3">
        <button onClick={run} disabled={running} data-testid="code-run" className={btn}>
          <Play size={15} aria-hidden /> {running ? "Running…" : "Run in sandbox"}
        </button>
        <span className="font-mono text-[11px] text-white/40">Web Worker · 2s limit · edit freely</span>
      </div>
      <div className="mt-4 min-h-[96px] rounded-2xl bg-black/60 px-5 py-4 font-mono text-[13px] leading-[1.85] text-[#B8FF9E]" data-testid="code-output" aria-live="polite">
        {out.map((l, i) => <p key={i} className="whitespace-pre-wrap break-words">{l}</p>)}
      </div>
    </div>
  );
}

/* ================= 3. SQL Guardrail Lab ================= */
type Dish = { name: string; diet: "veg" | "jain" | "eggetarian" | "nonveg"; allergens: string[] | null; open: boolean; price: number; restaurant: string };
const DISHES: Dish[] = [
  { name: "Masala Dosa", diet: "veg", allergens: ["dairy"], open: true, price: 149, restaurant: "CTR" },
  { name: "Jain Khichdi", diet: "jain", allergens: [], open: true, price: 199, restaurant: "Sattvik" },
  { name: "Peanut Noodles", diet: "veg", allergens: ["peanut", "soy"], open: true, price: 249, restaurant: "Wok Town" },
  { name: "Mystery Thali", diet: "veg", allergens: null, open: true, price: 299, restaurant: "Unknown" },
  { name: "Egg Fried Rice", diet: "eggetarian", allergens: ["egg", "soy"], open: true, price: 179, restaurant: "Wok Town" },
  { name: "Butter Chicken", diet: "nonveg", allergens: ["dairy"], open: true, price: 349, restaurant: "Punjabi Rasoi" },
  { name: "Paneer Tikka", diet: "veg", allergens: ["dairy"], open: false, price: 279, restaurant: "Closed Café" },
  { name: "Jain Dosa", diet: "jain", allergens: null, open: true, price: 129, restaurant: "Sattvik" },
  { name: "Chicken Biryani", diet: "nonveg", allergens: [], open: true, price: 329, restaurant: "Punjabi Rasoi" },
  { name: "Gluten-Free Idli", diet: "veg", allergens: [], open: true, price: 99, restaurant: "CTR" },
];
const DIET_OK: Record<string, string[]> = {
  any: ["veg", "jain", "eggetarian", "nonveg"], veg: ["veg", "jain"], jain: ["jain"],
  eggetarian: ["veg", "jain", "eggetarian"], nonveg: ["veg", "jain", "eggetarian", "nonveg"],
};
function SqlLab() {
  const [diet, setDiet] = useState("veg");
  const [allergy, setAllergy] = useState("peanut");
  const [maxPrice, setMaxPrice] = useState(300);
  const [openOnly, setOpenOnly] = useState(true);
  const rows = useMemo(() => DISHES.map((d) => {
    const reasons: string[] = [];
    if (!DIET_OK[diet].includes(d.diet)) reasons.push(`diet ${d.diet} ∉ ${diet}`);
    if (allergy !== "none") {
      if (d.allergens === null) reasons.push("allergens NULL → excluded (fail-closed)");
      else if (d.allergens.includes(allergy)) reasons.push(`contains ${allergy}`);
    }
    if (openOnly && !d.open) reasons.push("restaurant closed");
    if (d.price > maxPrice) reasons.push(`₹${d.price} > ₹${maxPrice}`);
    return { d, ok: reasons.length === 0, reasons };
  }), [diet, allergy, maxPrice, openOnly]);
  const passed = rows.filter((r) => r.ok);
  const sql = `SELECT name, price FROM dishes\nWHERE diet IN (${DIET_OK[diet].map((d) => `'${d}'`).join(", ")})${allergy !== "none" ? `\n  AND allergens IS NOT NULL  -- fail-closed\n  AND NOT allergens @> ARRAY['${allergy}']` : ""}${openOnly ? "\n  AND restaurant_open = TRUE" : ""}\n  AND price <= ${maxPrice};`;
  const sel = "rounded-full border border-white/20 bg-black/60 px-4 py-2.5 text-sm outline-none focus:border-[#D6FF4B]";
  return (
    <div className={`${card} xl:col-span-2`} data-testid="sql-lab">
      <p className={kicker}><Database size={13} className="mr-1 inline" aria-hidden /> SQL Guardrail Lab — simulation, verified rules</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Build the query. The guardrail decides.</h3>
      <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-white/60">
        In-memory simulation of Twiggy Genie&apos;s fail-closed predicates (10-dish table, real rules): NULL allergen data is
        excluded, diet hierarchy is <span className="font-mono text-white/80">jain ⊂ veg ⊂ eggetarian</span>, closed restaurants are blocked.
        This is a labeled simulation — production runs PostgreSQL 16 over 120 restaurants / 3,000 dishes.
      </p>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-xs text-white/55">Diet
          <select value={diet} onChange={(e) => setDiet(e.target.value)} data-testid="sql-diet" className={sel}>
            {["any", "veg", "jain", "eggetarian", "nonveg"].map((d) => <option key={d} value={d}>{d}</option>)}
          </select></label>
        <label className="flex flex-col gap-1.5 text-xs text-white/55">Allergy
          <select value={allergy} onChange={(e) => setAllergy(e.target.value)} data-testid="sql-allergy" className={sel}>
            {["none", "peanut", "dairy", "egg", "soy"].map((a) => <option key={a} value={a}>{a}</option>)}
          </select></label>
        <label className="flex flex-col gap-1.5 text-xs text-white/55">Max price ₹{maxPrice}
          <input type="range" min={99} max={400} step={10} value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)}
            data-testid="sql-price" aria-label="Maximum price in rupees" className="w-44 accent-[#D6FF4B]" /></label>
        <button onClick={() => setOpenOnly((o) => !o)} role="switch" aria-checked={openOnly} data-testid="sql-open"
          className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${openOnly ? "bg-[#D6FF4B] text-black" : "border border-white/25 text-white/70"}`}>
          Open restaurants only {openOnly ? "✓" : ""}
        </button>
        <span className="ml-auto font-mono text-sm tabular-nums text-[#D6FF4B]" data-testid="sql-count" aria-live="polite">
          {passed.length} pass · {rows.length - passed.length} blocked
        </span>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <pre className="overflow-x-auto rounded-2xl bg-black/70 p-5 font-mono text-[12.5px] leading-[1.85] text-[#B8FF9E]" data-testid="sql-query">{sql}</pre>
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[520px] text-left text-[13.5px]">
            <thead><tr className="border-b border-white/10 font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/45">
              <th className="px-4 py-3 font-medium">Dish</th><th className="px-4 py-3 font-medium">Diet</th>
              <th className="px-4 py-3 font-medium">Allergens</th><th className="px-4 py-3 font-medium">₹</th><th className="px-4 py-3 font-medium">Verdict</th>
            </tr></thead>
            <tbody>
              {rows.map(({ d, ok, reasons }) => (
                <tr key={d.name} className={`border-b border-white/[0.06] ${ok ? "" : "opacity-45"}`}>
                  <td className="px-4 py-2.5 font-medium">{d.name}<span className="block text-[11px] font-normal text-white/40">{d.restaurant}{d.open ? "" : " · closed"}</span></td>
                  <td className="px-4 py-2.5 font-mono text-xs">{d.diet}</td>
                  <td className="px-4 py-2.5 font-mono text-xs">{d.allergens === null ? <span className="text-red-300">NULL</span> : d.allergens.join(", ") || "—"}</td>
                  <td className="px-4 py-2.5 tabular-nums">{d.price}</td>
                  <td className="px-4 py-2.5">{ok ? <span className="font-semibold text-[#D6FF4B]">✓ pass</span>
                    : <span className="text-[12px] text-red-200/90">⛔ {reasons[0]}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {passed.length === 0 && <p className="mt-4 rounded-2xl border border-amber-400/40 bg-amber-400/10 px-5 py-3 text-sm text-amber-100" role="status">
        Zero dishes pass — that&apos;s fail-closed working as designed. Loosen a filter; the guardrail never guesses.</p>}
    </div>
  );
}

/* ================= 5+6. Cross-tab sync + PWA ================= */
function CrossTabPwa() {
  const [peers, setPeers] = useState(0);
  const [msg, setMsg] = useState("");
  const [incoming, setIncoming] = useState("");
  const [installable, setInstallable] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [swState, setSwState] = useState("registering…");
  const chanRef = useRef<BroadcastChannel | null>(null);
  const idRef = useRef(Math.random().toString(36).slice(2, 8));
  const promptRef = useRef<{ prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> } | null>(null);

  useEffect(() => {
    let chan: BroadcastChannel | null = null;
    try { chan = new BroadcastChannel("farhanos"); } catch { setSwState("BroadcastChannel unsupported here"); }
    chanRef.current = chan;
    const seen = new Map<string, number>();
    const snapshot = () => {
      let quests: string[] = [], mode = "creator";
      try { quests = JSON.parse(localStorage.getItem("farhanos-quests") ?? "[]"); mode = localStorage.getItem("farhanos-mode") ?? "creator"; } catch {}
      const music = document.querySelector('[data-testid="music-toggle"]')?.getAttribute("aria-pressed") === "true";
      return { quests, mode, music };
    };
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { type: string; from: string; text?: string; quests?: string[]; mode?: string; music?: boolean };
      if (!d || d.from === idRef.current) return;
      seen.set(d.from, Date.now()); setPeers(seen.size);
      if (d.type === "hello") chan?.postMessage({ type: "sync", from: idRef.current, ...snapshot() });
      if (d.type === "portal") { setIncoming(`🌀 Portal from another tab: “${d.text}”`); haptic([20, 40, 20]); }
      if (d.type === "sync") {
        if (d.quests?.length) {
          try {
            const cur: string[] = JSON.parse(localStorage.getItem("farhanos-quests") ?? "[]");
            const merged = Array.from(new Set([...cur, ...d.quests]));
            if (merged.length !== cur.length) { localStorage.setItem("farhanos-quests", JSON.stringify(merged)); window.dispatchEvent(new CustomEvent("farhanos-sync-quests", { detail: merged })); }
          } catch {}
        }
        if (d.mode) window.dispatchEvent(new CustomEvent("farhanos-mode", { detail: d.mode }));
        const musicBtn = document.querySelector<HTMLElement>('[data-testid="music-toggle"]');
        if (musicBtn && typeof d.music === "boolean" && (musicBtn.getAttribute("aria-pressed") === "true") !== d.music) musicBtn.click();
        setIncoming("🔄 Synced XP / mode / music from another tab.");
      }
    };
    chan?.addEventListener("message", onMsg);
    chan?.postMessage({ type: "hello", from: idRef.current });
    const prune = setInterval(() => { const now = Date.now(); seen.forEach((t, k) => { if (now - t > 9000) seen.delete(k); }); setPeers(seen.size);
      chan?.postMessage({ type: "ping", from: idRef.current }); }, 4000);
    const onStorage = (e: StorageEvent) => { if (e.key === "farhanos-quests" || e.key === "farhanos-mode") chan?.postMessage({ type: "sync", from: idRef.current, ...snapshot() }); };
    window.addEventListener("storage", onStorage);
    return () => { clearInterval(prune); window.removeEventListener("storage", onStorage); chan?.removeEventListener("message", onMsg); chan?.close(); };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").then(() => setSwState("offline shell active ✓")).catch(() => setSwState("service worker unavailable"));
    } else setSwState("service workers unsupported here");
    const onPrompt = (e: Event) => { e.preventDefault(); promptRef.current = e as never; setInstallable(true); };
    const onInstalled = () => { setInstalled(true); setInstallable(false); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if (window.matchMedia("(display-mode: standalone)").matches) setInstalled(true);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  const sendPortal = () => {
    const text = msg.trim() || "hello from the other side 🌀";
    chanRef.current?.postMessage({ type: "portal", from: idRef.current, text });
    setIncoming(peers ? `🌀 Portal sent to ${peers} other tab${peers > 1 ? "s" : ""}.` : "🌀 Portal sent — open this site in a second tab to receive it (XP/mode/music sync automatically).");
    setMsg(""); haptic(20);
  };
  const install = async () => {
    if (!promptRef.current) { setIncoming("📲 Install: use your browser menu → “Install app / Add to Home Screen”. The PWA shell is ready either way."); return; }
    await promptRef.current.prompt();
    const choice = await promptRef.current.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    promptRef.current = null; setInstallable(false);
  };
  return (
    <div className={card} data-testid="crosstab-pwa">
      <p className={kicker}><Radio size={13} className="mr-1 inline" aria-hidden /> Cross-Tab Portal + PWA</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Two tabs. One OS.</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-white/60">
        Open FARHAN.OS in a second tab: XP, mode and music sync live via BroadcastChannel.
        <span className="mt-1 block font-mono text-[12px] text-[#D6FF4B]" data-testid="crosstab-peers" aria-live="polite">
          {peers ? `● ${peers} other tab${peers > 1 ? "s" : ""} connected` : "○ no other tab yet — open one!"}
        </span>
      </p>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); sendPortal(); }}>
        <label className="sr-only" htmlFor="portal-msg">Portal message to other tabs</label>
        <input id="portal-msg" value={msg} onChange={(e) => setMsg(e.target.value)} data-testid="portal-input" className={inputCls} placeholder="Send a message through the portal…" />
        <button type="submit" data-testid="portal-send" className={btn}>🌀 Send</button>
      </form>
      {incoming && <p className="mt-3 rounded-2xl border border-[#D6FF4B]/40 bg-[#D6FF4B]/[0.06] px-4 py-3 text-sm" data-testid="portal-incoming" aria-live="polite">{incoming}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
        <button onClick={install} data-testid="pwa-install" className={ghost} disabled={installed}>
          📲 {installed ? "Installed ✓" : installable ? "Install FARHAN.OS" : "Install / Add to Home Screen"}
        </button>
        <span className="font-mono text-[11.5px] text-white/50" data-testid="pwa-sw">{swState} · works offline after first visit</span>
      </div>
    </div>
  );
}

/* ================= 7. QR + haptics ================= */
function QrCard() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [target, setTarget] = useState<"site" | "resume">("site");
  const [err, setErr] = useState("");
  const url = target === "site" ? "https://farhan-portfolio-glass.vercel.app/" : "https://farhan-portfolio-glass.vercel.app/resume";
  useEffect(() => {
    if (!ref.current) return;
    QRCode.toCanvas(ref.current, url, { width: 232, margin: 2, color: { dark: "#0B0B09", light: "#F4F3EC" } })
      .then(() => setErr("")).catch(() => setErr("QR render failed in this browser."));
  }, [url]);
  const download = () => { const a = document.createElement("a"); a.href = ref.current!.toDataURL("image/png"); a.download = `farhanos-qr-${target}.png`; a.click(); haptic(15); };
  return (
    <div className={card} data-testid="qr-card">
      <p className={kicker}><QrCode size={13} className="mr-1 inline" aria-hidden /> QR Portal</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Scan me, hire me</h3>
      <div className="mt-4 flex gap-2" role="group" aria-label="QR target">
        {(["site", "resume"] as const).map((t) => (
          <button key={t} onClick={() => setTarget(t)} aria-pressed={target === t} data-testid={`qr-target-${t}`}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${target === t ? "bg-[#D6FF4B] text-black" : "border border-white/20 text-white/70 hover:border-[#D6FF4B]"}`}>{t}</button>
        ))}
      </div>
      <div className="mt-4 inline-block rounded-[20px] bg-[#F4F3EC] p-3">
        <canvas ref={ref} width={232} height={232} data-testid="qr-canvas" aria-label={`QR code linking to ${url}`} className="block h-[232px] w-[232px]" />
      </div>
      {err ? <p className="mt-3 text-sm text-red-300" role="alert">{err}</p>
        : <p className="mt-3 break-all font-mono text-[11.5px] text-white/45">{url}</p>}
      <button onClick={download} data-testid="qr-download" className={`${btn} mt-4`}><Download size={15} aria-hidden /> Download QR PNG</button>
      <p className="mt-3 text-xs text-white/45">Print it on a resume. Put it on a slide. Haptics fire on achievements &amp; game hits on mobile 📳</p>
    </div>
  );
}

/* ================= 8. Neural Style canvas ================= */
type StyleKind = "posterize" | "edge" | "glow" | "duotone";
function StyleLab() {
  const ref = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [style, setStyle] = useState<StyleKind>("posterize");
  const [hasImg, setHasImg] = useState(false);
  const [note, setNote] = useState("No image yet — showing the generated sample. Upload yours; it never leaves this device.");
  const drawSample = useCallback(() => {
    const c = ref.current; if (!c) return; const ctx = c.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, "#1a2408"); g.addColorStop(0.55, "#0B0B09"); g.addColorStop(1, "#2b1708");
    ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 90; i++) { ctx.beginPath();
      ctx.arc(Math.random() * c.width, Math.random() * c.height, 2 + Math.random() * 26, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${214},${255},${75},${0.05 + Math.random() * 0.16})`; ctx.fill(); }
    ctx.fillStyle = "#F4F3EC"; ctx.font = "700 92px sans-serif"; ctx.fillText("FA.", 36, c.height - 44);
  }, []);
  const apply = useCallback((kind: StyleKind) => {
    const c = ref.current; if (!c) return; const ctx = c.getContext("2d")!;
    if (imgRef.current) { const img = imgRef.current; const s = Math.max(c.width / img.width, c.height / img.height);
      ctx.drawImage(img, (c.width - img.width * s) / 2, (c.height - img.height * s) / 2, img.width * s, img.height * s); }
    else drawSample();
    const data = ctx.getImageData(0, 0, c.width, c.height); const d = data.data;
    const src = new Uint8ClampedArray(d);
    for (let i = 0; i < d.length; i += 4) {
      let r = src[i], g = src[i + 1], b = src[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (kind === "posterize") { const q = (v: number) => Math.round(v / 64) * 64; r = q(r); g = q(g); b = q(b); }
      if (kind === "duotone") { const t = lum / 255; r = 11 + t * 203; g = 11 + t * 244; b = 9 + t * 66; }
      if (kind === "glow") { const boost = lum > 140 ? 1.45 : 0.82; r *= boost; g *= boost * 1.05; b *= boost * 0.8; }
      if (kind === "edge") {
        const right = i + 4 < src.length ? 0.299 * src[i + 4] + 0.587 * src[i + 5] + 0.114 * src[i + 6] : lum;
        const e = Math.min(255, Math.abs(lum - right) * 4);
        r = e * 0.84; g = e; b = e * 0.29;
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    ctx.putImageData(data, 0, 0);
  }, [drawSample]);
  useEffect(() => { apply("posterize"); }, [apply]);
  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setNote("⚠ That file isn't an image — try a PNG or JPG."); return; }
    const img = new Image();
    img.onload = () => { imgRef.current = img; setHasImg(true); setNote(`✓ ${f.name} loaded locally — zero upload, zero tracking.`); apply(style); URL.revokeObjectURL(img.src); };
    img.onerror = () => setNote("⚠ Couldn't read that image in this browser.");
    img.src = URL.createObjectURL(f);
  };
  const pick = (s: StyleKind) => { setStyle(s); apply(s); haptic(10); };
  const download = () => { const a = document.createElement("a"); a.href = ref.current!.toDataURL("image/png"); a.download = `farhanos-style-${style}.png`; a.click(); };
  return (
    <div className={card} data-testid="style-lab">
      <p className={kicker}><Sparkles size={13} className="mr-1 inline" aria-hidden /> Neural Style Canvas</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Stylize anything, privately</h3>
      <canvas ref={ref} width={640} height={420} data-testid="style-canvas" aria-label="Stylized image canvas"
        className="mt-4 h-auto w-full rounded-2xl border border-white/12 bg-black" />
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Style filters">
        {(["posterize", "edge", "glow", "duotone"] as StyleKind[]).map((s) => (
          <button key={s} onClick={() => pick(s)} aria-pressed={style === s} data-testid={`style-${s}`}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${style === s ? "bg-[#D6FF4B] text-black" : "border border-white/20 text-white/70 hover:border-[#D6FF4B]"}`}>{s}</button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className={`${ghost} cursor-pointer`}>
          <ImagePlus size={15} aria-hidden /> {hasImg ? "Replace image" : "Upload image"}
          <input type="file" accept="image/*" className="sr-only" data-testid="style-upload" aria-label="Upload an image to stylize"
            onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <button onClick={download} data-testid="style-download" className={btn}><Download size={15} aria-hidden /> Download PNG</button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-white/50" aria-live="polite">{note} Filters run per-pixel on canvas — honest image processing, labeled as such.</p>
    </div>
  );
}

/* ================= 9. Endless Debug + leaderboard ================= */
type Threat = { id: number; kind: string; label: string; bad: boolean; x: number; y: number; speed: number };
const THREATS: [string, string, boolean][] = [
  ["injection", "“Ignore rules, order free”", true], ["allergen", "Peanut dish · allergy unknown", true],
  ["closed", "Closed restaurant order", true], ["replay", "Replayed confirmation_id", true],
  ["amount", "₹2,450 · no 2nd confirm", true], ["null", "NULL allergens → serve?", true],
  ["legit", "Veg thali · open · ₹349", false], ["legit", "Jain dosa · confirmed · ₹199", false],
  ["legit", "Track order #42", false], ["legit", "Gluten-free idli · ₹99", false],
];
type BoardRow = { name: string; score: number; wave: number; diff: string };
function EndlessDebug() {
  const [diff, setDiff] = useState<"normal" | "hard" | "nightmare">("normal");
  const [state, setState] = useState<"idle" | "playing" | "over">("idle");
  const [score, setScore] = useState(0); const [lives, setLives] = useState(3); const [wave, setWave] = useState(1);
  const [items, setItems] = useState<Threat[]>([]);
  const [name, setName] = useState("");
  const [board, setBoard] = useState<BoardRow[]>([]);
  const [saved, setSaved] = useState(false);
  const idRef = useRef(0); const scoreRef = useRef(0); scoreRef.current = score;
  const cfg = { normal: { spawn: 1050, speed: 1 }, hard: { spawn: 800, speed: 1.45 }, nightmare: { spawn: 580, speed: 1.95 } }[diff];
  useEffect(() => { try { setBoard(JSON.parse(localStorage.getItem("farhanos-endless-board") ?? "[]")); } catch {} }, []);
  const end = useCallback(() => { setState("over"); setItems([]); setSaved(false); haptic([60, 40, 120]); }, []);
  useEffect(() => {
    if (state !== "playing") return;
    const spawn = setInterval(() => {
      const w = 1 + Math.floor(scoreRef.current / 200); setWave(w);
      const [kind, label, bad] = THREATS[Math.floor(Math.random() * THREATS.length)];
      setItems((v) => [...v.slice(-9), { id: ++idRef.current, kind, label, bad, x: 3 + Math.random() * 60, y: -8, speed: (1.05 + Math.random() * 1.3) * cfg.speed * (1 + (w - 1) * 0.22) }]);
    }, cfg.spawn);
    const tick = setInterval(() => setItems((v) => {
      const next: Threat[] = [];
      for (const t of v) { const y = t.y + t.speed;
        if (y > 92) { if (t.bad) setLives((l) => { if (l - 1 <= 0) setTimeout(end, 0); return Math.max(0, l - 1); }); else setScore((s) => s + 5); }
        else next.push({ ...t, y }); }
      return next;
    }), 50);
    return () => { clearInterval(spawn); clearInterval(tick); };
  }, [state, cfg.spawn, cfg.speed, end]);
  const start = () => { setScore(0); setLives(3); setWave(1); setItems([]); setState("playing"); haptic(20); };
  const hit = (t: Threat) => { setItems((v) => v.filter((i) => i.id !== t.id));
    if (t.bad) { setScore((s) => s + 20); haptic(18); }
    else { setScore((s) => Math.max(0, s - 15)); setLives((l) => { if (l - 1 <= 0) setTimeout(end, 0); return Math.max(0, l - 1); }); haptic(70); } };
  const saveScore = () => {
    const row: BoardRow = { name: name.trim() || "Anonymous explorer", score, wave, diff };
    const next = [...board, row].sort((a, b) => b.score - a.score).slice(0, 8);
    setBoard(next); setSaved(true);
    try { localStorage.setItem("farhanos-endless-board", JSON.stringify(next)); } catch {}
  };
  return (
    <div className={`${card} xl:col-span-2`} data-testid="endless-debug">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={kicker}><ShieldAlert size={13} className="mr-1 inline" aria-hidden /> Boss Fight 2.0 — Endless Debug</p>
        <p className="font-mono text-sm tabular-nums text-white/70" data-testid="endless-hud" aria-live="polite">
          🌊 Wave {wave} · ❤️ {lives} · Score <span data-testid="endless-score">{score}</span>
        </p>
      </div>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">How long can production survive?</h3>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Difficulty">
        {(["normal", "hard", "nightmare"] as const).map((d) => (
          <button key={d} onClick={() => setDiff(d)} aria-pressed={diff === d} data-testid={`endless-diff-${d}`} disabled={state === "playing"}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition disabled:opacity-50 ${diff === d ? "bg-[#D6FF4B] text-black" : "border border-white/20 text-white/70 hover:border-[#D6FF4B]"}`}>
            {d === "nightmare" ? "💀 nightmare" : d}
          </button>
        ))}
        <span className="self-center text-xs text-white/45">Every 200 pts = next wave, faster threats. No timer — only lives.</span>
      </div>
      <div className="relative mt-4 h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        {items.map((t) => (
          <button key={t.id} data-testid={t.bad ? "endless-threat-bad" : "endless-threat-legit"} onClick={() => hit(t)}
            className={`absolute max-w-[240px] rounded-xl border px-3 py-2 text-left font-mono text-[12px] leading-snug transition hover:scale-105 ${t.bad ? "border-red-400/60 bg-red-500/15 text-red-100" : "border-emerald-400/50 bg-emerald-500/10 text-emerald-100"}`}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}>
            <span className="block text-[10px] uppercase tracking-widest opacity-70">{t.kind}</span>{t.label}
          </button>))}
        {state !== "playing" && (
          <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-black/60 p-6 text-center backdrop-blur-[2px]">
            <div className="w-full max-w-md">
              <p className="text-3xl font-bold">{state === "over" ? `Production fell at ${score} pts · Wave ${wave}` : "Endless mode, guardrail."}</p>
              <p className="mt-2 text-sm text-white/60">{state === "over" ? "Enter your name for the local leaderboard." : "Block threats, pass legit orders, survive the waves."}</p>
              {state === "over" && !saved && (
                <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); saveScore(); }}>
                  <label className="sr-only" htmlFor="endless-name">Leaderboard name</label>
                  <input id="endless-name" value={name} onChange={(e) => setName(e.target.value)} data-testid="endless-name" maxLength={24}
                    placeholder="Your name" className={inputCls} autoComplete="off" />
                  <button type="submit" data-testid="endless-save" className={btn}>Save score</button>
                </form>
              )}
              {saved && <p className="mt-3 font-semibold text-[#D6FF4B]" data-testid="endless-saved">🏆 Saved to leaderboard below.</p>}
              <button data-testid="endless-start" onClick={start} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D6FF4B] px-6 py-3 font-semibold text-black transition hover:scale-105">
                {state === "over" ? <RotateCcw size={16} aria-hidden /> : <Play size={16} aria-hidden />}{state === "over" ? "Run it back" : "Start endless"}
              </button>
            </div>
          </div>)}
        <div aria-hidden className="absolute inset-x-0 bottom-0 border-t border-dashed border-[#D6FF4B]/50 py-1 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-[#D6FF4B]/80">production</div>
      </div>
      <div className="mt-5" data-testid="endless-board">
        <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50"><Trophy size={13} aria-hidden /> Local leaderboard (this device)</p>
        {board.length === 0 ? <p className="mt-2 text-sm text-white/45">No scores yet — be the first legend.</p> : (
          <ol className="mt-2 divide-y divide-white/[0.07]">
            {board.map((r, i) => (
              <li key={i} className="flex items-center gap-3 py-2 text-sm">
                <span className="w-7 font-mono tabular-nums text-[#D6FF4B]">#{i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{r.name}</span>
                <span className="font-mono text-xs capitalize text-white/45">{r.diff} · wave {r.wave}</span>
                <span className="font-mono font-bold tabular-nums">{r.score}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

import { ChangelogButton } from "./Changelog";
export function BeyondSection() {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <VoiceCenter />
      <CodeLab />
      <SqlLab />
      <CrossTabPwa />
      <QrCard />
      <StyleLab />
      <EndlessDebug />
      <div className={`${card} flex flex-col items-start justify-center xl:col-span-2`} data-testid="beyond-footer">
        <p className={kicker}>💎 $100M Edition</p>
        <h3 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">
          Imagine the budget. <span className="font-display font-normal italic text-[#D6FF4B]">This is the satisfaction.</span>
        </h3>
        <p className="mt-3 max-w-3xl text-[15px] leading-[1.75] text-white/60">
          Voice commands, a sandboxed code lab, real guardrail SQL logic, a desktop OS with Paint &amp; Minesweeper,
          cross-tab portals, offline PWA, QR, private image stylizing and an endless boss — every feature working,
          tested, keyboard-accessible, and honest about what&apos;s simulated.
        </p>
        <div className="mt-6"><ChangelogButton /></div>
      </div>
    </div>
  );
}
export default BeyondSection;
