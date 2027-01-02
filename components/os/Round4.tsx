"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Copy, Download, Eraser, Music, Play, RotateCcw, Save, Sparkles, Swords, Timer, Trophy, VolumeX } from "lucide-react";
import { copyText } from "../shared";

/* ================= Quest / XP system ================= */
export function unlockQuest(id: string) {
  try { window.dispatchEvent(new CustomEvent("farhanos-quest", { detail: id })); } catch {}
}
const QUESTS: { id: string; title: string; hint: string; xp: number; icon: string }[] = [
  { id: "boot", title: "System Boot", hint: "Load FARHAN.OS", xp: 10, icon: "⏻" },
  { id: "agent", title: "Interrogator", hint: "Ask Farhan's Agent a question", xp: 20, icon: "🤖" },
  { id: "trace", title: "Trace Runner", hint: "Run the live agent trace", xp: 20, icon: "🛰️" },
  { id: "game", title: "Threat Blocker", hint: "Play Debug the Agent", xp: 20, icon: "🛡️" },
  { id: "drawer", title: "Case Opener", hint: "Open a project case study / dossier", xp: 15, icon: "📂" },
  { id: "desktop", title: "Desktop Citizen", hint: "Enter Desktop Mode", xp: 25, icon: "🖥️" },
  { id: "resume", title: "Recruiter Move", hint: "Download the resume PDF", xp: 30, icon: "📄" },
  { id: "boss", title: "Boss Slayer", hint: "Win the Interview Boss Fight", xp: 40, icon: "👹" },
  { id: "music", title: "Lo-fi Listener", hint: "Start the generative ambient music", xp: 10, icon: "🎧" },
  { id: "ascii", title: "ASCII Whisperer", hint: "Disturb the ASCII monogram", xp: 10, icon: "🔤" },
  { id: "guestbook", title: "Signed in Ink", hint: "Sign the guestbook", xp: 25, icon: "✍️" },
  { id: "speedrun", title: "Speed Runner", hint: "Find all 5 hidden orbs", xp: 40, icon: "⚡" },
  { id: "tilt", title: "Gravity Bender", hint: "Enable tilt parallax", xp: 10, icon: "🧭" },
  { id: "shake", title: "Earthquake", hint: "Shake the device (or simulate it)", xp: 15, icon: "🌋" },
];
const TOTAL_XP = QUESTS.reduce((a, q) => a + q.xp, 0);

export function QuestSystem() {
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<{ key: number; title: string; xp: number; icon: string }[]>([]);
  const unlockedRef = useRef<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("farhanos-quests");
      if (raw) { const arr = JSON.parse(raw) as string[]; unlockedRef.current = arr; setUnlocked(arr); }
    } catch {}
  }, []);
  const unlock = useCallback((id: string) => {
    const q = QUESTS.find((x) => x.id === id);
    if (!q || unlockedRef.current.includes(id)) return;
    const next = [...unlockedRef.current, id];
    unlockedRef.current = next; setUnlocked(next);
    try { localStorage.setItem("farhanos-quests", JSON.stringify(next)); } catch {}
    try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.([18, 40, 18]); } catch {}
    const key = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { key, title: q.title, xp: q.xp, icon: q.icon }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 4200);
  }, []);
  useEffect(() => {
    const boot = setTimeout(() => unlock("boot"), 1600);
    const onQuest = (e: Event) => unlock((e as CustomEvent<string>).detail);
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-testid],a[download]");
      if (!el) return;
      const tid = el.dataset.testid ?? "";
      if (tid.startsWith("agent-prompt-")) unlock("agent");
      else if (tid === "trace-run") unlock("trace");
      else if (tid === "game-start") unlock("game");
      else if (tid.startsWith("work-row-") || tid.startsWith("uni-open-") || tid.startsWith("hscroll-open-")) unlock("drawer");
      else if (tid === "desktop-mode-open") unlock("desktop");
      else if (el.tagName === "A" && el.hasAttribute("download")) unlock("resume");
    };
    const onSync = (e: Event) => { const arr = (e as CustomEvent<string[]>).detail;
      if (Array.isArray(arr)) { const merged = Array.from(new Set([...unlockedRef.current, ...arr]));
        unlockedRef.current = merged; setUnlocked(merged); } };
    window.addEventListener("farhanos-sync-quests", onSync);
    window.addEventListener("farhanos-quest", onQuest);
    document.addEventListener("click", onClick, true);
    return () => { clearTimeout(boot); window.removeEventListener("farhanos-sync-quests", onSync); window.removeEventListener("farhanos-quest", onQuest); document.removeEventListener("click", onClick, true); };
  }, [unlock]);
  const xp = QUESTS.filter((q) => unlocked.includes(q.id)).reduce((a, q) => a + q.xp, 0);
  const level = Math.floor(xp / 75) + 1;
  const pct = Math.min(100, ((xp % 75) / 75) * 100);
  return (
    <>
      <div className="no-print pointer-events-none fixed bottom-20 right-4 z-[74] flex flex-col items-end gap-2" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.key} data-testid="quest-toast" initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 80, opacity: 0 }}
              className="rounded-2xl border border-[#0E5A52]/60 bg-black/85 px-4 py-3 shadow-[0_0_30px_rgba(14,90,82,0.25)] backdrop-blur">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0E5A52]">Achievement unlocked</p>
              <p className="mt-0.5 font-semibold text-white">{t.icon} {t.title} <span className="text-[#0E5A52]">+{t.xp} XP</span></p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="no-print fixed bottom-4 right-4 z-[73]">
        <AnimatePresence>
          {open && (
            <motion.div initial={{ y: 16, opacity: 0, scale: 0.97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 16, opacity: 0, scale: 0.97 }}
              data-testid="quest-panel" role="dialog" aria-label="Quest achievements"
              className="mb-3 max-h-[62vh] w-[min(340px,calc(100vw-2rem))] overflow-y-auto rounded-[24px] border border-white/15 bg-[#07332F]/95 p-5 backdrop-blur-xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#0E5A52]">Quest log</p>
              <p className="mt-1 text-xl font-bold text-white">Level {level} Explorer</p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={xp} aria-valuemax={TOTAL_XP} aria-label="Experience points">
                <div data-testid="quest-xp-bar" className="h-full rounded-full bg-[#0E5A52] transition-all duration-700" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-1.5 font-mono text-[11px] tabular-nums text-white/55" data-testid="quest-xp">{xp} / {TOTAL_XP} XP · {unlocked.length}/{QUESTS.length} achievements</p>
              <ul className="mt-4 space-y-2.5">
                {QUESTS.map((q) => {
                  const done = unlocked.includes(q.id);
                  return (
                    <li key={q.id} className={`flex items-start gap-3 rounded-2xl border px-3.5 py-2.5 ${done ? "border-[#0E5A52]/45 bg-[#0E5A52]/[0.07]" : "border-white/10 opacity-55"}`}>
                      <span aria-hidden className="text-lg leading-none">{done ? q.icon : "🔒"}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-white">{q.title}</span>
                        <span className="block text-[12px] leading-snug text-white/55">{q.hint}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#0E5A52]">+{q.xp}</span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
        <button onClick={() => setOpen((o) => !o)} data-testid="quest-toggle" aria-expanded={open}
          className="ml-auto flex items-center gap-2 rounded-full border border-[#0E5A52]/60 bg-black/80 px-4 py-2.5 font-mono text-[12px] font-semibold text-[#0E5A52] backdrop-blur transition hover:scale-105 active:scale-95">
          ⚔️ Lv {level} · {xp} XP
        </button>
      </div>
    </>
  );
}

const card = "rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7";
const kicker = "font-mono text-[11px] uppercase tracking-[0.2em] text-[#0E5A52]";

/* ================= Interview Boss Fight ================= */
type BossQ = { q: string; options?: string[]; answer: number; typed?: string[]; fact: string };
const BOSS_QS: BossQ[] = [
  { q: "Twiggy Genie ships with how many backend pytest tests passing?", options: ["42/42", "91/91", "120/120", "8/8"], answer: 1, fact: "91/91 pytest tests passing." },
  { q: "A dish has NULL allergen data. What does the fail-closed guardrail do?", options: ["Assumes it's safe", "Asks the LLM to guess", "Excludes it — never assumed safe", "Serves it with a warning"], answer: 2, fact: "NULL allergen data is excluded in SQL, never assumed safe." },
  { q: "ClipForge's local agent is designed around which real GPU constraint?", options: ["RTX 4090 · 24 GB", "RTX 2050 · 4 GB VRAM", "No GPU at all", "A100 · 80 GB"], answer: 1, fact: "RTX 2050, 4 GB VRAM, 16 GB RAM — sequential model loading + CPU fallback." },
  { q: "At NIT Calicut, seismic modeling beat XGBoost/KNN by how much, over how many records?", options: ["5% · 1,000", "22% · 16,694", "50% · 500", "22% · 3,000"], answer: 1, fact: "22% accuracy gain across 16,694 records." },
  { q: "Typed strike: PaceCheck flags silences longer than how many milliseconds? (number only)", answer: -1, typed: ["300"], fact: "Silences >300ms and visual static >3s." },
  { q: "Typed strike: Twiggy demands a second explicit confirmation above what rupee amount? (number only)", answer: -1, typed: ["2000", "2,000", "₹2000", "₹2,000"], fact: "Second confirmation above ₹2,000, single-use confirmation_id." },
  { q: "AgentOS is built from how many workflow modules and REST APIs?", options: ["3 modules · 6 APIs", "5 modules · 12 APIs", "12 modules · 5 APIs", "8 modules · 8 APIs"], answer: 1, fact: "5 workflow modules, 12 REST APIs." },
];
function BossFight() {
  const [phase, setPhase] = useState<"idle" | "fight" | "won" | "lost">("idle");
  const [idx, setIdx] = useState(0);
  const [bossHp, setBossHp] = useState(100);
  const [playerHp, setPlayerHp] = useState(100);
  const [score, setScore] = useState(0);
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState("");
  const [time, setTime] = useState(25);
  const [shared, setShared] = useState(false);
  const q = BOSS_QS[idx];
  const start = () => { setPhase("fight"); setIdx(0); setBossHp(100); setPlayerHp(100); setScore(0); setTyped(""); setFeedback(""); setTime(25); setShared(false); };
  const resolve = useCallback((correct: boolean) => {
    const dmg = Math.ceil(100 / BOSS_QS.length);
    const nb = correct ? Math.max(0, bossHp - dmg) : bossHp;
    const np = correct ? playerHp : Math.max(0, playerHp - 25);
    setBossHp(nb); setPlayerHp(np);
    if (correct) setScore((s) => s + 100 + time * 2);
    setFeedback(`${correct ? "💥 Critical hit!" : "🩸 The boss strikes back."} ${BOSS_QS[idx].fact}`);
    setTimeout(() => {
      if (nb <= 0 || idx === BOSS_QS.length - 1) {
        const won = nb <= 0 || (correct && np > 0 && idx === BOSS_QS.length - 1 && nb <= dmg);
        setPhase(np <= 0 ? "lost" : won || nb < 100 ? "won" : "lost");
        if (np > 0 && nb < 100) unlockQuest("boss");
      } else if (np <= 0) setPhase("lost");
      else { setIdx(idx + 1); setTyped(""); setFeedback(""); setTime(25); }
    }, 1400);
  }, [bossHp, playerHp, idx, time]);
  useEffect(() => {
    if (phase !== "fight" || feedback) return;
    if (time <= 0) { resolve(false); return; }
    const t = setTimeout(() => setTime((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, time, feedback, resolve]);
  const share = async () => {
    await copyText(`👹 I ${phase === "won" ? "defeated" : "fought"} the Interview Boss on FARHAN.OS — score ${score}. Think you can hire better? farhan-portfolio-glass.vercel.app`);
    setShared(true);
  };
  return (
    <div className={card} data-testid="boss-fight">
      <p className={kicker}>👹 Interview Boss Fight</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Defeat the hiring manager</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-white/60">Timed questions, every answer a verified fact from the work above. Correct answers damage the boss. Wrong answers hurt.</p>
      {phase === "idle" && (
        <button onClick={start} data-testid="boss-start" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-6 py-3 font-semibold text-black transition hover:scale-105 active:scale-95">
          <Swords size={16} aria-hidden /> Enter the arena
        </button>
      )}
      {(phase === "fight" || phase === "won" || phase === "lost") && (
        <div className="mt-6 space-y-4">
          <div>
            <p className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-white/55"><span>👹 Hiring Manager</span><span className="tabular-nums">{bossHp} HP</span></p>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10"><div data-testid="boss-hp" className="h-full bg-gradient-to-r from-[#0E5A52] to-[#17806F] transition-all duration-500" style={{ width: `${bossHp}%` }} /></div>
            <p className="mt-3 flex justify-between font-mono text-[11px] uppercase tracking-wider text-white/55"><span>⚔️ You</span><span className="tabular-nums">{playerHp} HP · Score {score}</span></p>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10"><div data-testid="player-hp" className="h-full bg-[#0E5A52] transition-all duration-500" style={{ width: `${playerHp}%` }} /></div>
          </div>
          {phase === "fight" && q && (
            <div>
              <p className="font-mono text-[11px] tabular-nums text-white/45">Question {idx + 1}/{BOSS_QS.length} · ⏱ {time}s</p>
              <p className="mt-2 text-lg font-semibold leading-snug" data-testid="boss-question">{q.q}</p>
              {q.options ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, i) => (
                    <button key={o} data-testid={`boss-option-${i}`} disabled={!!feedback} onClick={() => resolve(i === q.answer)}
                      className="rounded-2xl border border-white/18 px-4 py-3 text-left text-[15px] transition hover:border-[#0E5A52] hover:bg-[#0E5A52]/10 disabled:opacity-50">{o}</button>
                  ))}
                </div>
              ) : (
                <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!feedback) resolve((q.typed ?? []).includes(typed.trim())); }}>
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} data-testid="boss-typed" inputMode="numeric" aria-label="Type your answer"
                    className="min-w-0 flex-1 rounded-full border border-white/20 bg-black/50 px-5 py-3 outline-none focus:border-[#0E5A52]" placeholder="Type the number…" />
                  <button type="submit" data-testid="boss-typed-submit" className="rounded-full bg-[#E9A319] px-5 py-3 font-semibold text-black">Strike</button>
                </form>
              )}
              {feedback && <p data-testid="boss-feedback" aria-live="polite" className="mt-4 rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-[14px] text-white/85">{feedback}</p>}
            </div>
          )}
          {(phase === "won" || phase === "lost") && (
            <div data-testid="boss-result" className="rounded-2xl border border-[#0E5A52]/40 bg-[#0E5A52]/[0.06] p-5 text-center">
              <p className="text-4xl" aria-hidden>{phase === "won" ? "🏆" : "💀"}</p>
              <p className="mt-2 text-2xl font-bold">{phase === "won" ? "Boss defeated. Offer letter unlocked." : "The boss survives… this time."}</p>
              <p className="mt-1 font-mono text-sm tabular-nums text-white/65">Final score {score}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button onClick={start} data-testid="boss-retry" className="inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-5 py-2.5 font-semibold text-black"><RotateCcw size={15} aria-hidden /> Fight again</button>
                <button onClick={share} data-testid="boss-share" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5"><Copy size={15} aria-hidden /> {shared ? "Copied ✓" : "Copy score"}</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ================= Generative ambient music ================= */
function GenerativeMusic() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    cancelAnimationFrame(rafRef.current);
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null; analyserRef.current = null; setOn(false);
    const c = canvasRef.current; const g = c?.getContext("2d"); if (c && g) g.clearRect(0, 0, c.width, c.height);
  }, []);
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); cancelAnimationFrame(rafRef.current); ctxRef.current?.close().catch(() => {}); }, []);
  const start = () => {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC(); ctxRef.current = ctx;
    const master = ctx.createGain(); master.gain.value = 0.5;
    const analyser = ctx.createAnalyser(); analyser.fftSize = 128; analyserRef.current = analyser;
    master.connect(analyser); analyser.connect(ctx.destination);
    const chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]];
    const penta = [440, 523.25, 587.33, 659.25, 783.99, 880];
    let step = 0;
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
    const tone = (freq: number, type: OscillatorType, dur: number, vol: number, when = 0) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = type; o.frequency.value = freq;
      const t0 = ctx.currentTime + when;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.1);
    };
    const tick = () => {
      const bar = Math.floor(step / 8) % chords.length;
      if (step % 8 === 0) {
        chords[bar].forEach((f) => tone(f, "triangle", 4.2, 0.055));
        tone(chords[bar][0] / 2, "sine", 3.6, 0.11);
      }
      if (step % 2 === 1 && Math.random() < 0.72) tone(penta[Math.floor(Math.random() * penta.length)], "sine", 1.4, 0.07);
      if (step % 4 === 2) {
        const src = ctx.createBufferSource(); src.buffer = noiseBuf;
        const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 6000;
        const g = ctx.createGain(); g.gain.value = 0.018;
        src.connect(f); f.connect(g); g.connect(master); src.start(); src.stop(ctx.currentTime + 0.06);
      }
      if (Math.random() < 0.16) { // vinyl crackle
        const src = ctx.createBufferSource(); src.buffer = noiseBuf;
        const g = ctx.createGain(); g.gain.value = 0.012;
        src.connect(g); g.connect(master); src.start(); src.stop(ctx.currentTime + 0.015);
      }
      step++;
    };
    tick(); timerRef.current = setInterval(tick, 480);
    const draw = () => {
      const c = canvasRef.current; const g = c?.getContext("2d"); const an = analyserRef.current;
      if (c && g && an) {
        const arr = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(arr);
        g.clearRect(0, 0, c.width, c.height);
        const bars = 36; const bw = c.width / bars;
        for (let i = 0; i < bars; i++) {
          const v = arr[Math.floor((i / bars) * arr.length * 0.8)] / 255;
          const h = Math.max(3, v * c.height);
          g.fillStyle = i % 5 === 0 ? "#17806F" : "#0E5A52";
          g.fillRect(i * bw + 1, c.height - h, bw - 2, h);
        }
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    draw(); setOn(true); unlockQuest("music");
  };
  return (
    <div className={card} data-testid="generative-music">
      <p className={kicker}>🎧 Generative lo-fi</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Music composed live, in your browser</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-white/60">No audio files. WebAudio synthesizes pads, bass, pentatonic plucks, hats and vinyl crackle — a new loop every visit.</p>
      <canvas ref={canvasRef} width={640} height={110} data-testid="music-visualizer" aria-hidden className="mt-5 h-[110px] w-full rounded-2xl bg-black/60" />
      <button onClick={() => (on ? stop() : start())} data-testid="music-toggle" aria-pressed={on}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-6 py-3 font-semibold text-black transition hover:scale-105 active:scale-95">
        {on ? <VolumeX size={16} aria-hidden /> : <Music size={16} aria-hidden />} {on ? "Stop the loop" : "Play generative lo-fi"}
      </button>
      <p className="ml-3 inline font-mono text-[11px] uppercase tracking-wider text-white/45" data-testid="music-state">{on ? "▶ playing" : "■ stopped"}</p>
    </div>
  );
}

/* ================= Tilt parallax + shake ================= */
function TiltShake() {
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(false);
  const [burst, setBurst] = useState(0);
  const [msg, setMsg] = useState("Mouse works here. On a phone, enable tilt — then shake it. 🌋");
  const lastShake = useRef(0);
  const doShake = useCallback(() => {
    const now = Date.now(); if (now - lastShake.current < 1200) return; lastShake.current = now;
    setBurst((b) => b + 1); setMsg("🌋 EARTHQUAKE! Secret shake detected — achievement unlocked."); unlockQuest("shake");
  }, []);
  useEffect(() => {
    if (!enabled) return;
    let lastMag = 0;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      setRot({ x: Math.max(-14, Math.min(14, (e.beta - 45) / 3)), y: Math.max(-14, Math.min(14, e.gamma / 3)) });
    };
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity; if (!a || a.x == null) return;
      const mag = Math.hypot(a.x, a.y ?? 0, a.z ?? 0);
      if (Math.abs(mag - lastMag) > 16) doShake();
      lastMag = mag;
    };
    window.addEventListener("deviceorientation", onOrient);
    window.addEventListener("devicemotion", onMotion);
    return () => { window.removeEventListener("deviceorientation", onOrient); window.removeEventListener("devicemotion", onMotion); };
  }, [enabled, doShake]);
  const enable = async () => {
    try {
      const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      const DME = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> };
      if (DOE.requestPermission) await DOE.requestPermission();
      if (DME.requestPermission) await DME.requestPermission();
    } catch {}
    setEnabled(true); setMsg("Tilt live 🧭 — move your device. Shake for a secret."); unlockQuest("tilt");
  };
  return (
    <div className={card} data-testid="tilt-shake">
      <p className={kicker}>🧭 Tilt · Shake · Secrets</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Bend gravity with your phone</h3>
      <div className="relative mt-6 h-56 overflow-hidden rounded-[24px] bg-black/60" style={{ perspective: 800 }}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setRot({ x: -((e.clientY - r.top) / r.height - 0.5) * 22, y: ((e.clientX - r.left) / r.width - 0.5) * 22 }); }}
        onMouseLeave={() => setRot({ x: 0, y: 0 })}>
        <div className="absolute inset-0 grid place-items-center" style={{ transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`, transformStyle: "preserve-3d", transition: "transform .12s ease-out" }}>
          <p aria-hidden className="text-8xl" style={{ transform: "translateZ(70px)" }}>🧠</p>
          <p className="absolute font-mono text-[11px] uppercase tracking-[0.3em] text-[#0E5A52]" style={{ transform: "translateZ(110px)" }}>farhan.os core</p>
          {["🍜", "🎬", "🤖", "⏱️", "🛰️"].map((g, i) => (
            <span key={g} aria-hidden className="absolute text-3xl" style={{ transform: `translateZ(${30 + i * 18}px) translate(${Math.cos(i * 1.26) * 130}px, ${Math.sin(i * 1.26) * 62}px)` }}>{g}</span>
          ))}
        </div>
        <AnimatePresence>{burst > 0 && (
          <motion.div key={burst} initial={{ opacity: 1, scale: 0.6 }} animate={{ opacity: 0, scale: 1.6 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}
            className="pointer-events-none absolute inset-0 grid place-items-center text-6xl" aria-hidden>💥🌋✨</motion.div>
        )}</AnimatePresence>
      </div>
      <p className="mt-4 text-[14px] text-white/65" data-testid="tilt-msg" aria-live="polite">{msg}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={enable} data-testid="tilt-enable" aria-pressed={enabled} className="rounded-full bg-[#E9A319] px-5 py-2.5 font-semibold text-black transition hover:scale-105">
          {enabled ? "Tilt enabled ✓" : "Enable device tilt"}
        </button>
        <button onClick={doShake} data-testid="shake-simulate" className="rounded-full border border-white/30 px-5 py-2.5 transition hover:border-[#0E5A52] hover:text-[#0E5A52]">Simulate shake 🌋</button>
      </div>
    </div>
  );
}

/* ================= ASCII monogram ================= */
function AsciiHero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const disturbed = useRef(false);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const W = 880, H = 380; canvas.width = W; canvas.height = H;
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const octx = off.getContext("2d"); if (!octx) return;
    octx.font = "900 350px Arial, sans-serif"; octx.textAlign = "center"; octx.textBaseline = "middle";
    octx.fillStyle = "#F7EFDC"; octx.fillText("FA", W / 2, H / 2 + 8);
    const img = octx.getImageData(0, 0, W, H).data;
    type Pt = { x: number; y: number }; const pts: Pt[] = [];
    for (let y = 5; y < H; y += 10) for (let x = 5; x < W; x += 10) if (img[(y * W + x) * 4 + 3] > 120) pts.push({ x, y });
    const chars = ".:-=+*#%@";
    const mouse = { x: -9999, y: -9999 };
    let raf = 0; let t = 0; let visible = true;
    const draw = () => {
      t += 0.03;
      ctx.fillStyle = "#07332F"; ctx.fillRect(0, 0, W, H);
      ctx.font = "bold 12px ui-monospace, monospace"; ctx.textAlign = "center";
      for (const p of pts) {
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        const wave = 0.5 + 0.5 * Math.sin(t + p.x * 0.02 + p.y * 0.03);
        const heat = Math.max(0, 1 - d / 190);
        const idx = Math.min(chars.length - 1, Math.floor(wave * 4 + heat * 6));
        const push = heat * 26; const ang = Math.atan2(p.y - mouse.y, p.x - mouse.x);
        ctx.fillStyle = heat > 0.45 ? "#17806F" : heat > 0.15 ? "#0E5A52" : `rgba(247,239,220,${0.6 + wave * 0.4})`;
        ctx.fillText(chars[idx], p.x + Math.cos(ang) * push, p.y + Math.sin(ang) * push);
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    draw();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    io.observe(canvas);
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * W; mouse.y = ((e.clientY - r.top) / r.height) * H;
      if (!disturbed.current) { disturbed.current = true; unlockQuest("ascii"); }
      if (reduce) draw();
    };
    canvas.addEventListener("pointermove", onMove);
    return () => { cancelAnimationFrame(raf); io.disconnect(); canvas.removeEventListener("pointermove", onMove); };
  }, [reduce]);
  return (
    <div className={card} data-testid="ascii-hero">
      <p className={kicker}>🔤 ASCII portrait engine</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Farhan, rendered in raw text</h3>
      <p className="mt-2 text-[14px] text-white/60">Thousands of characters sampled from the FA monogram. Move your cursor through it — density, color and displacement react live.</p>
      <canvas ref={ref} data-testid="ascii-canvas" aria-label="Interactive ASCII art FA monogram reacting to pointer"
        className="mt-5 aspect-[880/380] w-full touch-none rounded-2xl border border-white/10 bg-black" />
    </div>
  );
}

/* ================= Guestbook signature ================= */
type Sig = { name: string; img: string; date: string };
function Guestbook() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false); const strokes = useRef(0); const last = useRef<{ x: number; y: number } | null>(null);
  const [name, setName] = useState("");
  const [sigs, setSigs] = useState<Sig[]>([]);
  const [msg, setMsg] = useState("");
  useEffect(() => { try { setSigs(JSON.parse(localStorage.getItem("farhanos-guestbook") ?? "[]") as Sig[]); } catch {} }, []);
  useEffect(() => {
    const c = ref.current; const g = c?.getContext("2d"); if (!c || !g) return;
    g.fillStyle = "#07332F"; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = "rgba(14,90,82,0.25)"; g.setLineDash([6, 8]); g.beginPath();
    g.moveTo(24, c.height - 52); g.lineTo(c.width - 24, c.height - 52); g.stroke(); g.setLineDash([]);
  }, []);
  const pos = (e: React.PointerEvent) => {
    const c = ref.current!; const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const save = () => {
    const c = ref.current; if (!c) return;
    if (strokes.current === 0) { setMsg("Draw your signature first ✍️"); return; }
    const entry: Sig = { name: name.trim() || "Anonymous explorer", img: c.toDataURL("image/png"), date: new Date().toLocaleDateString("en-IN") };
    const next = [entry, ...sigs].slice(0, 9); setSigs(next);
    try { localStorage.setItem("farhanos-guestbook", JSON.stringify(next)); } catch {}
    setMsg(`Signed ✓ Welcome to the guestbook, ${entry.name}.`); unlockQuest("guestbook");
  };
  const download = () => {
    const c = ref.current; if (!c) return;
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = "farhanos-signature.png"; a.click();
  };
  const clear = () => {
    const c = ref.current; const g = c?.getContext("2d"); if (!c || !g) return;
    g.fillStyle = "#07332F"; g.fillRect(0, 0, c.width, c.height); strokes.current = 0; setMsg("");
  };
  return (
    <div className={card} data-testid="guestbook">
      <p className={kicker}>✍️ Draw-to-unlock guestbook</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Sign the wall of explorers</h3>
      <p className="mt-2 text-[14px] text-white/60">Draw with mouse or finger. Saved only on this device — your signature, your browser.</p>
      <canvas ref={ref} width={720} height={260} data-testid="guest-canvas" aria-label="Signature pad — draw to sign"
        className="mt-5 aspect-[720/260] w-full cursor-crosshair touch-none rounded-2xl border border-white/15"
        onPointerDown={(e) => { drawing.current = true; strokes.current++; last.current = pos(e); (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          if (!drawing.current) return; const c = ref.current; const g = c?.getContext("2d"); if (!c || !g || !last.current) return;
          const p = pos(e); g.strokeStyle = "#0E5A52"; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round";
          g.shadowColor = "rgba(14,90,82,0.7)"; g.shadowBlur = 8;
          g.beginPath(); g.moveTo(last.current.x, last.current.y); g.lineTo(p.x, p.y); g.stroke(); last.current = p;
        }}
        onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }} />
      <div className="mt-4 flex flex-wrap gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} data-testid="guest-name" aria-label="Your name" placeholder="Your name (optional)"
          className="min-w-0 flex-1 rounded-full border border-white/20 bg-black/50 px-5 py-2.5 outline-none focus:border-[#0E5A52]" />
        <button onClick={save} data-testid="guest-save" className="inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-5 py-2.5 font-semibold text-black transition hover:scale-105"><Save size={15} aria-hidden /> Sign</button>
        <button onClick={download} data-testid="guest-download" aria-label="Download signature PNG" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2.5 transition hover:border-[#0E5A52] hover:text-[#0E5A52]"><Download size={15} aria-hidden /> PNG</button>
        <button onClick={clear} data-testid="guest-clear" aria-label="Clear signature pad" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2.5 transition hover:border-[#0E5A52] hover:text-[#0E5A52]"><Eraser size={15} aria-hidden /> Clear</button>
      </div>
      {msg && <p data-testid="guest-msg" aria-live="polite" className="mt-3 text-[14px] text-[#0E5A52]">{msg}</p>}
      {sigs.length > 0 && (
        <div className="mt-5 grid grid-cols-3 gap-3" data-testid="guest-gallery">
          {sigs.map((s, i) => (
            <figure key={`${s.date}-${i}`} className="overflow-hidden rounded-2xl border border-white/12 bg-black/60">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.img} alt={`Signature by ${s.name}`} className="aspect-[720/260] w-full object-cover" />
              <figcaption className="truncate px-3 py-2 font-mono text-[10.5px] text-white/55">{s.name} · {s.date}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= Speed-run ================= */
const ORB_SPOTS: { section: string; clue: string; style: string }[] = [
  { section: "work", clue: "Orb 1 hides among the flagships in production.", style: "top:18px;right:22px" },
  { section: "lab", clue: "Orb 2 lurks in The Lab, near systems you can break.", style: "top:22px;left:20px" },
  { section: "universe", clue: "Orb 3 orbits the Project Universe.", style: "top:16px;right:26px" },
  { section: "certs", clue: "Orb 4 is certified. Check the credentials wall.", style: "bottom:20px;right:24px" },
  { section: "writing", clue: "Orb 5 is written between the Field Notes.", style: "top:20px;left:24px" },
];
function SpeedRun() {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [found, setFound] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [runs, setRuns] = useState<number[]>([]);
  const startRef = useRef(0);
  useEffect(() => {
    try {
      const b = localStorage.getItem("farhanos-speed-best"); if (b) setBest(Number(b));
      setRuns(JSON.parse(localStorage.getItem("farhanos-speed-runs") ?? "[]") as number[]);
    } catch {}
    return () => document.querySelectorAll(".speed-orb").forEach((n) => n.remove());
  }, []);
  useEffect(() => {
    if (phase !== "running") return;
    const iv = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 100);
    return () => clearInterval(iv);
  }, [phase]);
  const finish = useCallback(() => {
    const t = (Date.now() - startRef.current) / 1000;
    setElapsed(t); setPhase("done"); unlockQuest("speedrun");
    setRuns((prev) => { const next = [...prev, t].sort((a, b) => a - b).slice(0, 5); try { localStorage.setItem("farhanos-speed-runs", JSON.stringify(next)); } catch {} return next; });
    setBest((prev) => { const nb = prev == null ? t : Math.min(prev, t); try { localStorage.setItem("farhanos-speed-best", String(nb)); } catch {} return nb; });
  }, []);
  const start = () => {
    document.querySelectorAll(".speed-orb").forEach((n) => n.remove());
    setFound(0); setElapsed(0); setPhase("running"); startRef.current = Date.now();
    let count = 0;
    ORB_SPOTS.forEach((spot, i) => {
      const sec = document.getElementById(spot.section); if (!sec) return;
      if (getComputedStyle(sec).position === "static") sec.style.position = "relative";
      const btn = document.createElement("button");
      btn.className = "speed-orb"; btn.textContent = "✦"; btn.dataset.testid = `speed-orb-${i}`;
      btn.setAttribute("aria-label", `Hidden speed-run orb ${i + 1}`);
      btn.setAttribute("style", `position:absolute;${spot.style};z-index:40;width:34px;height:34px;border-radius:999px;border:1px solid rgba(14,90,82,.8);background:rgba(7,51,47,.55);color:#0E5A52;font-size:17px;opacity:.55;cursor:pointer;box-shadow:0 0 18px rgba(14,90,82,.45)`);
      btn.addEventListener("mouseenter", () => { btn.style.opacity = "1"; btn.style.transform = "scale(1.25)"; });
      btn.addEventListener("click", () => {
        btn.remove(); count++; setFound(count);
        if (count >= ORB_SPOTS.length) finish();
      });
      sec.appendChild(btn);
    });
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <div className={card} data-testid="speedrun">
      <p className={kicker}>⚡ Speed-run mode</p>
      <h3 className="mt-2 text-3xl font-bold tracking-tight">Find 5 hidden orbs. Fast.</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-white/60">Starting scatters glowing ✦ orbs across Work, Lab, Universe, Certs and Writing. Hunt them down against the clock.</p>
      <p className="mt-4 font-mono text-sm tabular-nums text-white/70" data-testid="speed-hud">
        <Timer size={14} className="mr-1 inline" aria-hidden /> {elapsed.toFixed(1)}s · Found {found}/5{best != null ? ` · Best ${best.toFixed(1)}s` : ""}
      </p>
      {phase === "running" && <p className="mt-2 text-[14px] text-[#0E5A52]" data-testid="speed-clue">{ORB_SPOTS[Math.min(found, 4)].clue}</p>}
      {phase === "done" && <p className="mt-2 flex items-center gap-2 font-semibold text-[#0E5A52]" data-testid="speed-done"><Trophy size={16} aria-hidden /> All 5 orbs in {elapsed.toFixed(1)}s!</p>}
      <button onClick={start} data-testid="speed-start" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E9A319] px-6 py-3 font-semibold text-black transition hover:scale-105 active:scale-95">
        <Play size={16} aria-hidden /> {phase === "idle" ? "Start speed-run" : "Restart speed-run"}
      </button>
      {runs.length > 0 && (
        <div className="mt-5" data-testid="speed-leaderboard">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">Local leaderboard (this device)</p>
          <ol className="mt-2 space-y-1 font-mono text-sm tabular-nums text-white/70">
            {runs.map((r, i) => <li key={i}>{i + 1}. {r.toFixed(1)}s {i === 0 ? "👑" : ""}</li>)}
          </ol>
        </div>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-[12px] text-white/40"><Sparkles size={13} aria-hidden /> Orbs are subtle — hover glows reveal them.</p>
    </div>
  );
}

export function Round4Section() {
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <BossFight />
      <GenerativeMusic />
      <AsciiHero />
      <TiltShake />
      <Guestbook />
      <SpeedRun />
    </div>
  );
}
