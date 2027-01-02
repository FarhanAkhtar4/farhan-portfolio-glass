"use client";
import { useEffect, useRef, useState } from "react";
import { Bomb, Eraser, Flag, RotateCcw } from "lucide-react";

export function haptic(pattern: number | number[] = 18) {
  try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern); } catch { /* unsupported */ }
}

/* ---------- Paint ---------- */
export function PaintApp() {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState("#0E5A52");
  const [size, setSize] = useState(5);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); if (!ctx) return;
    ctx.fillStyle = "#07332F"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(247,239,220,.35)"; ctx.font = "600 22px sans-serif";
    ctx.fillText("paint here ✦", 24, 42);
  }, []);
  const pos = (e: React.PointerEvent) => {
    const c = ref.current!, r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const stroke = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const c = ref.current!, ctx = c.getContext("2d")!; const p = pos(e);
    ctx.strokeStyle = color; ctx.lineWidth = size; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(last.current?.x ?? p.x, last.current?.y ?? p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    last.current = p;
  };
  const clear = () => { const c = ref.current!, ctx = c.getContext("2d")!; ctx.fillStyle = "#07332F"; ctx.fillRect(0, 0, c.width, c.height); };
  const download = () => { const a = document.createElement("a"); a.href = ref.current!.toDataURL("image/png"); a.download = "farhanos-paint.png"; a.click(); };
  return (
    <div className="p-4" data-testid="app-paint">
      <canvas ref={ref} width={640} height={380} data-testid="paint-canvas" aria-label="Paint canvas — draw with mouse or finger"
        className="h-[240px] w-full touch-none rounded-xl border border-white/12 bg-[#07332F]"
        onPointerDown={(e) => { drawing.current = true; last.current = pos(e); (e.target as HTMLElement).setPointerCapture(e.pointerId); stroke(e); }}
        onPointerMove={stroke} onPointerUp={() => { drawing.current = false; last.current = null; }} onPointerCancel={() => { drawing.current = false; }} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {["#0E5A52", "#17806F", "#17806F", "#17806F", "#F7EFDC"].map((c) => (
          <button key={c} onClick={() => setColor(c)} aria-label={`Brush colour ${c}`} aria-pressed={color === c}
            className={`h-8 w-8 rounded-full border-2 transition hover:scale-110 ${color === c ? "border-white" : "border-white/25"}`} style={{ background: c }} />
        ))}
        <label className="ml-1 flex items-center gap-2 text-xs text-white/60">Brush
          <input type="range" min={2} max={24} value={size} onChange={(e) => setSize(+e.target.value)} aria-label="Brush size" className="w-24 accent-[#0E5A52]" />
        </label>
        <button onClick={clear} className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-2 text-sm hover:border-[#0E5A52] hover:text-[#0E5A52]"><Eraser size={14} aria-hidden /> Clear</button>
        <button onClick={download} data-testid="paint-download" className="rounded-full bg-[#E9A319] px-4 py-2 text-sm font-semibold text-black">Save PNG</button>
      </div>
    </div>
  );
}

/* ---------- Minesweeper ---------- */
type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };
const MW = 9, MH = 9, MINES = 10;
function newBoard(): Cell[] {
  const cells: Cell[] = Array.from({ length: MW * MH }, () => ({ mine: false, open: false, flag: false, n: 0 }));
  let placed = 0;
  while (placed < MINES) { const i = Math.floor(Math.random() * cells.length); if (!cells[i].mine) { cells[i].mine = true; placed++; } }
  const nb = (i: number) => { const x = i % MW, y = Math.floor(i / MW); const out: number[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < MW && ny >= 0 && ny < MH && (dx || dy)) out.push(ny * MW + nx); } return out; };
  cells.forEach((c, i) => { c.n = nb(i).filter((j) => cells[j].mine).length; });
  return cells;
}
export function MinesweeperApp() {
  const [board, setBoard] = useState<Cell[]>(() => newBoard());
  const [state, setState] = useState<"playing" | "won" | "lost">("playing");
  const [flagMode, setFlagMode] = useState(false);
  const reset = () => { setBoard(newBoard()); setState("playing"); };
  const open = (i: number) => {
    if (state !== "playing") return;
    if (flagMode) { setBoard((b) => b.map((c, j) => j === i && !c.open ? { ...c, flag: !c.flag } : c)); return; }
    const b = board.map((c) => ({ ...c }));
    if (b[i].flag || b[i].open) return;
    if (b[i].mine) { b.forEach((c) => { if (c.mine) c.open = true; }); setBoard(b); setState("lost"); haptic([60, 40, 120]); return; }
    const stack = [i];
    while (stack.length) { const j = stack.pop()!; if (b[j].open) continue; b[j].open = true;
      if (b[j].n === 0) { const x = j % MW, y = Math.floor(j / MW);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < MW && ny >= 0 && ny < MH) stack.push(ny * MW + nx); } } }
    setBoard(b); haptic(12);
    if (b.filter((c) => c.open).length === MW * MH - MINES) { setState("won"); haptic([30, 40, 30, 40, 80]); }
  };
  return (
    <div className="p-4" data-testid="app-minesweeper">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-mono text-xs text-white/60" data-testid="mines-state" aria-live="polite">
          {state === "won" ? "🏆 Cleared! Guardrails held." : state === "lost" ? "💥 Boom. Fail-open detected." : `💣 ${MINES} mines · ${board.filter((c) => c.flag).length} flagged`}
        </p>
        <button onClick={() => setFlagMode((f) => !f)} aria-pressed={flagMode} data-testid="mines-flag-mode"
          className={`ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition ${flagMode ? "bg-[#E9A319] text-black" : "border border-white/25 hover:border-[#0E5A52]"}`}>
          <Flag size={14} aria-hidden /> Flag mode
        </button>
        <button onClick={reset} data-testid="mines-reset" className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-3.5 py-2 text-sm hover:border-[#0E5A52]"><RotateCcw size={14} aria-hidden /> New game</button>
      </div>
      <div className="mt-3 grid grid-cols-9 gap-1" role="grid" aria-label="Minesweeper board">
        {board.map((c, i) => (
          <button key={i} onClick={() => open(i)} data-testid={i === 40 ? "mines-center" : undefined}
            aria-label={`Cell ${i + 1}${c.open ? (c.mine ? ", mine" : `, ${c.n} adjacent mines`) : c.flag ? ", flagged" : ""}`}
            className={`grid aspect-square place-items-center rounded-md font-mono text-sm font-bold transition ${c.open ? (c.mine ? "bg-[#0E5A52]/80 text-white" : "bg-white/[0.08] text-[#0E5A52]") : "bg-white/[0.16] hover:bg-[#0E5A52]/35"}`}>
            {c.open ? (c.mine ? <Bomb size={15} aria-hidden /> : c.n || "") : c.flag ? "🚩" : ""}
          </button>
        ))}
      </div>
      <p className="mt-2.5 text-xs text-white/45">Tap to reveal · Flag mode to mark mines · keyboard: Tab + Enter.</p>
    </div>
  );
}

/* ---------- Calculator ---------- */
export function CalculatorApp() {
  const [expr, setExpr] = useState("");
  const [out, setOut] = useState("0");
  const press = (k: string) => {
    haptic(8);
    if (k === "C") { setExpr(""); setOut("0"); return; }
    if (k === "⌫") { setExpr((e) => e.slice(0, -1)); return; }
    if (k === "=") {
      if (!/^[0-9+\-*/(). %]+$/.test(expr) || !expr.trim()) { setOut("Error"); return; }
      try {
        const v = Function(`"use strict"; return (${expr.replace(/%/g, "/100")})`)() as number;
        setOut(Number.isFinite(v) ? String(Math.round(v * 1e10) / 1e10) : "Error");
      } catch { setOut("Error"); }
      return;
    }
    setExpr((e) => (e + k).slice(0, 40));
  };
  const keys = ["C", "(", ")", "⌫", "7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "%", "+", "="];
  return (
    <div className="p-4" data-testid="app-calculator">
      <div className="rounded-2xl bg-black/60 px-5 py-4 text-right" aria-live="polite">
        <p className="min-h-[20px] break-all font-mono text-sm text-white/50" data-testid="calc-expr">{expr || " "}</p>
        <p className="break-all text-4xl font-bold tabular-nums" data-testid="calc-out">{out}</p>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {keys.map((k) => (
          <button key={k} onClick={() => press(k)} data-testid={`calc-${k === "=" ? "eq" : k}`}
            className={`rounded-xl py-3.5 font-mono text-lg font-semibold transition active:scale-95 ${k === "=" ? "col-span-4 bg-[#E9A319] text-black" : "bg-white/[0.08] hover:bg-white/[0.16]"}`}>{k}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Notes ---------- */
export function NotesApp() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState("");
  useEffect(() => { try { setText(localStorage.getItem("farhanos-notes") ?? ""); } catch {} }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      try { localStorage.setItem("farhanos-notes", text); setSaved(text ? `Saved locally · ${new Date().toLocaleTimeString()}` : ""); } catch {}
    }, 500);
    return () => clearTimeout(t);
  }, [text]);
  return (
    <div className="p-4" data-testid="app-notes">
      <label className="sr-only" htmlFor="os-notes">Notes, saved on this device</label>
      <textarea id="os-notes" value={text} onChange={(e) => setText(e.target.value)} data-testid="notes-input" rows={9}
        placeholder={"Ideas, interview prep, things to ask Farhan…\nSaved only on this device."}
        className="w-full resize-y rounded-2xl border border-white/12 bg-[#07332F] p-4 leading-[1.7] text-[#F7EFDC] outline-none placeholder:text-white/30 focus:border-[#0E5A52]" />
      <p className="mt-2 flex justify-between font-mono text-[11px] text-white/45">
        <span data-testid="notes-saved" aria-live="polite">{saved}</span><span className="tabular-nums">{text.length} chars</span>
      </p>
    </div>
  );
}
