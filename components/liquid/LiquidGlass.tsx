"use client";
/**
 * Liquid Glass interaction layer (branch: liquid-glass-interactions)
 * 1 Liquid glass pill nav · 2 Progressive blur header · 3 Search expand
 * 4 Momentum projection rail · 5 Rubber banding · 6 Specular tracking
 * 7 Origin-aware menu · 8 Toggle squash · 9 Hold to confirm · 10 Island morph
 * All effects degrade under prefers-reduced-motion; transform/opacity only.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowUpRight, Briefcase, Check, Copy, FileText, Github, History, Linkedin,
  Mail, PenLine, Search, Sparkles, X,
} from "lucide-react";
import { profile, projects, type Project } from "@/data/portfolio";
import { copyText } from "../shared";

export type LiquidAction = { id: string; label: string; hint: string; run: () => void };

const NAV = [
  { label: "Work", href: "/#work", id: "work", Icon: Briefcase },
  { label: "Writing", href: "/writing", id: "writing", Icon: PenLine },
  { label: "Experience", href: "/#experience", id: "experience", Icon: History },
  { label: "Resume", href: "/resume", id: "resume", Icon: FileText },
];

/* ---------- liquid-motion preference (the squash toggle controls this) ---------- */
function useLiquidMotion() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    try { setOn(localStorage.getItem("liquid-motion") !== "off"); } catch { /* noop */ }
    const h = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener("liquid-motion", h);
    return () => window.removeEventListener("liquid-motion", h);
  }, []);
  const set = useCallback((v: boolean) => {
    setOn(v);
    try { localStorage.setItem("liquid-motion", v ? "on" : "off"); } catch { /* noop */ }
    window.dispatchEvent(new CustomEvent("liquid-motion", { detail: v }));
  }, []);
  return [on, set] as const;
}

/* ---------- 6. Specular tracking: pointer on desktop, tilt on device ---------- */
function useSpecular(enabled: boolean) {
  const [tiltNeedsPermission, setTiltNeedsPermission] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    let raf = 0; let tx = 50, ty = 0;
    const paint = () => {
      raf = 0;
      root.style.setProperty("--spec-x", `${tx.toFixed(1)}%`);
      root.style.setProperty("--spec-y", `${ty.toFixed(1)}%`);
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onPointer = (e: PointerEvent) => {
      tx = (e.clientX / Math.max(1, window.innerWidth)) * 100;
      ty = Math.min(100, (e.clientY / Math.max(1, window.innerHeight)) * 100);
      queue();
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tx = 50 + Math.max(-45, Math.min(45, e.gamma)) * 1.1;
      ty = 50 + Math.max(-45, Math.min(45, e.beta - 45)) * 1.1;
      queue();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    const DOE = window.DeviceOrientationEvent as unknown as
      { requestPermission?: () => Promise<string> } | undefined;
    if (DOE && typeof DOE.requestPermission === "function" && window.matchMedia("(pointer: coarse)").matches) setTiltNeedsPermission(true);
    else window.addEventListener("deviceorientation", onTilt);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [enabled]);
  const requestTilt = useCallback(async () => {
    const DOE = window.DeviceOrientationEvent as unknown as
      { requestPermission?: () => Promise<string> } | undefined;
    try {
      const res = await DOE?.requestPermission?.();
      if (res === "granted") {
        setTiltNeedsPermission(false);
        const root = document.documentElement;
        window.addEventListener("deviceorientation", (e) => {
          if (e.gamma == null || e.beta == null) return;
          root.style.setProperty("--spec-x", `${50 + Math.max(-45, Math.min(45, e.gamma)) * 1.1}%`);
          root.style.setProperty("--spec-y", `${50 + Math.max(-45, Math.min(45, e.beta - 45)) * 1.1}%`);
        });
      }
    } catch { /* permission denied: pointer fallback remains */ }
  }, []);
  return { tiltNeedsPermission, requestTilt };
}

/* ---------- 1. Liquid glass pill: lens slides, labels bend as it passes ---------- */
function BendingLabel({ pillCenter, center, children }: {
  pillCenter: MotionValue<number>; center: number; children: React.ReactNode;
}) {
  const scale = useTransform(pillCenter, (x) => 1 + 0.14 * Math.exp(-(((x - center) / 55) ** 2)));
  const skewX = useTransform(pillCenter, (x) => {
    const d = (x - center) / 55;
    return -7 * d * Math.exp(-(d ** 2));
  });
  return <motion.span style={{ scale, skewX }} className="inline-flex items-center gap-1.5 will-change-transform">{children}</motion.span>;
}

function PillNav({ active, collapsed, liquidOn, testId }: {
  active: string; collapsed: boolean; liquidOn: boolean; testId: string;
}) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [boxes, setBoxes] = useState<{ x: number; w: number; c: number }[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const pillX = useMotionValue(0);
  const pillW = useMotionValue(0);
  const pillCenter = useTransform([pillX, pillW], ([x, w]) => (x as number) + (w as number) / 2);

  const measure = useCallback(() => {
    const wrap = wrapRef.current; if (!wrap) return;
    const wr = wrap.getBoundingClientRect();
    setBoxes(tabRefs.current.map((el) => {
      if (!el) return { x: 0, w: 0, c: 0 };
      const r = el.getBoundingClientRect();
      return { x: r.left - wr.left, w: r.width, c: r.left - wr.left + r.width / 2 };
    }));
  }, []);
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [measure, collapsed]);

  const activeIdx = Math.max(0, NAV.findIndex((n) => n.id === (active === "index" ? "work" : active)));
  const targetIdx = hover ?? activeIdx;
  useEffect(() => {
    const b = boxes[targetIdx]; if (!b || b.w === 0) return;
    const spring = reduce || !liquidOn
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 420, damping: 30, mass: 0.7 };
    const a1 = animate(pillX, b.x, spring);
    const a2 = animate(pillW, b.w, spring);
    return () => { a1.stop(); a2.stop(); };
  }, [boxes, targetIdx, pillX, pillW, reduce, liquidOn]);

  return (
    <div ref={wrapRef} data-testid={testId} className="relative flex items-center"
      onMouseLeave={() => setHover(null)}>
      {/* the lens */}
      <motion.div aria-hidden data-testid="liquid-pill"
        style={{ x: pillX, width: pillW }}
        className="liquid-lens pointer-events-none absolute inset-y-0 left-0 rounded-full" />
      {NAV.map((n, i) => {
        const hidden = collapsed && i !== activeIdx;
        return (
          <motion.span key={n.id} animate={hidden
            ? { opacity: 0, scale: 0.7, width: 0 }
            : { opacity: 1, scale: 1, width: "auto" }}
            transition={reduce ? { duration: 0 } : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden">
            <Link ref={(el) => { tabRefs.current[i] = el; }} href={n.href}
              aria-current={active === n.id ? "page" : undefined}
              tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}
              onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
              className={`relative z-10 block whitespace-nowrap rounded-full px-2.5 py-2.5 text-[13px] sm:py-2 transition-colors sm:px-4 sm:text-sm ${
                (active === n.id || (active === "index" && n.id === "work")) ? "font-semibold text-[#EFC26B]" : "text-white/80 hover:text-white"}`}>
              <BendingLabel pillCenter={pillCenter} center={boxes[i]?.c ?? 0}>
                <n.Icon size={15} aria-hidden className="hidden min-[430px]:block" />{n.label}
              </BendingLabel>
            </Link>
          </motion.span>
        );
      })}
    </div>
  );
}

/* ---------- 8. Toggle squash ---------- */
export function SquashToggle({ checked, onChange, label }: {
  checked: boolean; onChange: (v: boolean) => void; label: string;
}) {
  const reduce = useReducedMotion();
  const [squashKey, setSquashKey] = useState(0);
  return (
    <button type="button" role="switch" aria-checked={checked} data-testid="squash-toggle"
      aria-label={label}
      onClick={() => { setSquashKey((k) => k + 1); onChange(!checked); }}
      className="flex w-full items-center justify-between gap-4 rounded-2xl px-3 py-2.5 text-left text-sm text-white/85 transition hover:bg-white/[0.06]">
      <span>{label}</span>
      <span aria-hidden className={`relative h-[30px] w-[54px] shrink-0 rounded-full border transition-colors duration-300 ${
        checked ? "border-[#35C4B5]/60 bg-[#35C4B5]/25" : "border-white/20 bg-white/[0.06]"}`}>
        <motion.span key={squashKey}
          initial={false}
          animate={reduce
            ? { x: checked ? 24 : 0, scaleX: 1, scaleY: 1 }
            : { x: checked ? 24 : 0, scaleX: [1, 1.5, 0.8, 1], scaleY: [1, 0.68, 1.14, 1] }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="liquid-lens absolute left-[3px] top-[3px] h-[22px] w-[22px] rounded-full" />
      </span>
    </button>
  );
}

/* ---------- header: 1 + 2 + 3 + 6 + 7 + 8 ---------- */
export function LiquidHeader({ active, actions }: { active: string; actions: LiquidAction[] }) {
  const reduce = useReducedMotion();
  const [liquidOn, setLiquidOn] = useLiquidMotion();
  const { tiltNeedsPermission, requestTilt } = useSpecular(liquidOn && !reduce);
  const [scrolled, setScrolled] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  /* 2. progressive blur strength follows scroll */
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setScrolled(Math.min(1, window.scrollY / 140));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); };
  }, []);

  /* 3. ⌘K morphs the search button into the bar */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v); setMenuOpen(false);
      }
      if (e.key === "Escape") { setSearchOpen(false); setMenuOpen(false); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { if (searchOpen) inputRef.current?.focus(); else setQ(""); }, [searchOpen]);
  useEffect(() => { setIdx(0); }, [q]);

  const filtered = useMemo(
    () => actions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(q.toLowerCase())),
    [actions, q],
  );
  const choose = (a?: LiquidAction) => { if (!a) return; setSearchOpen(false); a.run(); };

  const blurLayers = [
    { blur: 20, mask: "linear-gradient(to bottom, black 0%, transparent 45%)" },
    { blur: 12, mask: "linear-gradient(to bottom, black 25%, transparent 70%)" },
    { blur: 6, mask: "linear-gradient(to bottom, black 50%, transparent 90%)" },
    { blur: 2, mask: "linear-gradient(to bottom, black 75%, transparent 100%)" },
  ];

  return (
    <>
      <header className="no-print fixed inset-x-0 top-0 z-[60]">
        {/* 2. progressive blur: 0→20px, strongest at the top edge */}
        <div aria-hidden data-testid="progressive-blur" className="pointer-events-none absolute inset-x-0 top-0 h-[104px]"
          style={{ opacity: scrolled }}>
          {blurLayers.map((l) => (
            <div key={l.blur} className="absolute inset-0" style={{
              backdropFilter: `blur(${l.blur}px) saturate(1.4)`,
              WebkitBackdropFilter: `blur(${l.blur}px) saturate(1.4)`,
              maskImage: l.mask, WebkitMaskImage: l.mask,
              background: "linear-gradient(to bottom, rgba(10,15,30,0.55), rgba(10,15,30,0))",
            }} />
          ))}
        </div>

        <div className="relative mx-auto mt-3 flex max-w-6xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
          <Link href="/" aria-label="Farhan Akhtar Makandar — home"
            className="liquid-glass shrink-0 rounded-full px-4 py-2 font-display text-lg italic text-[#F2EFE6]">
            Farhan<span className="text-[#E0A93E]">.</span>
          </Link>

          {/* 1 + 3: pill nav shrinks to the active tab while search expands */}
          <nav aria-label="Primary" className="liquid-glass hidden rounded-full p-1.5 md:block">
            <PillNav active={active} collapsed={searchOpen} liquidOn={liquidOn} testId="liquid-nav" />
          </nav>

          <div className="relative flex shrink-0 items-center gap-2">
            {/* 3. search button morphs into the search bar */}
            <motion.div data-testid="search-expand"
              animate={{ width: searchOpen ? "min(420px, 52vw)" : 92 }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }}
              className="liquid-glass relative overflow-visible rounded-full">
              {searchOpen ? (
                <div className="flex items-center gap-2 px-4 py-2">
                  <Search size={16} className="shrink-0 text-[#E0A93E]" aria-hidden />
                  <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, filtered.length - 1)); }
                      else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
                      else if (e.key === "Enter") { e.preventDefault(); choose(filtered[idx]); }
                      else if (e.key === "Escape") setSearchOpen(false);
                    }}
                    placeholder="Jump to work, writing, resume…"
                    aria-label="Search sections, projects and Field Notes"
                    aria-expanded="true" role="combobox" aria-controls="liquid-search-results"
                    data-testid="liquid-search-input"
                    className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none" />
                  <button onClick={() => setSearchOpen(false)} aria-label="Close search"
                    className="shrink-0 rounded-full p-1 text-white/70 transition hover:text-white">
                    <X size={15} aria-hidden />
                  </button>
                </div>
              ) : (
                <button onClick={() => { setSearchOpen(true); setMenuOpen(false); }}
                  aria-label="Search (Command K)" data-testid="liquid-search-button"
                  className="flex w-full items-center justify-center gap-2 px-4 py-2 font-mono text-xs text-white/80 transition hover:text-white">
                  <Search size={14} aria-hidden /> ⌘K
                </button>
              )}
              <AnimatePresence>
                {searchOpen && (
                  <motion.ul id="liquid-search-results" role="listbox" aria-label="Search results"
                    data-testid="liquid-search-results"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={reduce ? { duration: 0 } : { duration: 0.22 }}
                    className="liquid-glass liquid-solid absolute right-0 top-[calc(100%_+_10px)] max-h-[52vh] w-[min(420px,88vw)] origin-top-right overflow-y-auto rounded-3xl p-2">
                    {filtered.map((a, i) => (
                      <li key={a.id}>
                        <button role="option" aria-selected={idx === i} data-testid={`liquid-search-item-${a.id}`}
                          onMouseEnter={() => setIdx(i)} onClick={() => choose(a)}
                          className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left ${idx === i ? "bg-white/[0.08]" : ""}`}>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-white">{a.label}</span>
                            <span className="block truncate font-mono text-[11px] text-white/55">{a.hint}</span>
                          </span>
                          {idx === i && <ArrowUpRight size={14} className="shrink-0 text-[#E0A93E]" aria-hidden />}
                        </button>
                      </li>
                    ))}
                    {filtered.length === 0 && (
                      <li className="px-4 py-5 text-center text-sm text-white/60">No matches for “{q}”.</li>
                    )}
                  </motion.ul>
                )}
              </AnimatePresence>
            </motion.div>

            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
              className="hidden shrink-0 rounded-full bg-[#E0A93E] px-4 py-2 text-sm font-semibold text-[#0A0F1E] transition hover:bg-[#EFC26B] sm:block">
              PDF ↓
            </a>

            {/* 7. origin-aware menu */}
            <div className="relative">
              <button ref={menuBtnRef} onClick={() => { setMenuOpen((v) => !v); setSearchOpen(false); }}
                aria-haspopup="menu" aria-expanded={menuOpen} aria-label="More links and settings"
                data-testid="origin-menu-button"
                className="liquid-glass grid h-[38px] w-[38px] place-items-center rounded-full text-white/85 transition hover:text-white">
                <Sparkles size={16} aria-hidden />
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div role="menu" aria-label="More links and settings" data-testid="origin-menu"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.55, clipPath: "inset(0% 0% 88% 82% round 28px)" }}
                    animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.55, clipPath: "inset(0% 0% 88% 82% round 28px)" }}
                    transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 420, damping: 32 }}
                    style={{ transformOrigin: "calc(100% - 19px) 0px" }}
                    className="liquid-glass liquid-solid absolute right-0 top-[calc(100%_+_10px)] w-[min(300px,86vw)] rounded-[28px] p-2">
                    {[
                      { label: "GitHub @FarhanAkhtar4", href: profile.links.github, Icon: Github },
                      { label: "LinkedIn", href: profile.links.linkedin, Icon: Linkedin },
                      { label: "Field Notes — writing", href: "/writing", Icon: PenLine },
                      { label: "Resume — view", href: "/resume", Icon: FileText },
                    ].map(({ label, href, Icon }) => (
                      <Link key={label} href={href} role="menuitem"
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-white/85 transition hover:bg-white/[0.06] hover:text-white">
                        <Icon size={16} className="text-[#E0A93E]" aria-hidden /> {label}
                      </Link>
                    ))}
                    <div className="my-2 border-t border-white/10" aria-hidden />
                    {/* 8. squash toggle = liquid motion on/off */}
                    <SquashToggle checked={liquidOn} onChange={setLiquidOn} label="Liquid motion" />
                    {tiltNeedsPermission && (
                      <button onClick={requestTilt}
                        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm text-white/85 transition hover:bg-white/[0.06]">
                        <Sparkles size={16} className="text-[#35C4B5]" aria-hidden /> Enable tilt highlight
                      </button>
                    )}
                    <p className="px-3 pb-2 pt-1 text-[12px] leading-relaxed text-white/50">
                      Glass highlight follows your pointer{tiltNeedsPermission ? "" : " or phone tilt"}.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* mobile liquid dock — same pill, thumb reach */}
      <nav aria-label="Primary mobile"
        className="liquid-glass liquid-solid no-print fixed bottom-[78px] left-1/2 z-[70] -translate-x-1/2 rounded-full p-1.5 md:hidden"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        <PillNav active={active} collapsed={false} liquidOn={liquidOn} testId="liquid-nav-mobile" />
      </nav>
    </>
  );
}

/* ---------- 4 + 5. Momentum projection + rubber banding project rail ---------- */
export function MomentumRail({ openProject }: { openProject: (p: Project) => void }) {
  const reduce = useReducedMotion();
  const [liquidOn] = useLiquidMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [index, setIndex] = useState(0);
  const [bounds, setBounds] = useState({ min: 0, offsets: [0] });
  const drag = useRef<{ id: number; startX: number; startVal: number; lastX: number; lastT: number; v: number; moved: number } | null>(null);
  const suppressClick = useRef(false);

  const measure = useCallback(() => {
    const view = viewRef.current, track = trackRef.current;
    if (!view || !track) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const base = cards[0]?.offsetLeft ?? 0;
    const offsets = cards.map((c) => -(c.offsetLeft - base));
    const min = Math.min(0, view.clientWidth - track.scrollWidth);
    setBounds({ min, offsets: offsets.map((o) => Math.max(min, o)) });
  }, []);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    const t = setTimeout(measure, 400);
    return () => { window.removeEventListener("resize", measure); clearTimeout(t); };
  }, [measure]);

  const snapTo = useCallback((target: number, velocity = 0) => {
    const clamped = Math.max(bounds.min, Math.min(0, target));
    let best = 0, bestD = Infinity;
    bounds.offsets.forEach((o, i) => { const d = Math.abs(o - clamped); if (d < bestD) { bestD = d; best = i; } });
    setIndex(best);
    if (reduce || !liquidOn) { x.set(bounds.offsets[best]); return; }
    animate(x, bounds.offsets[best], {
      type: "spring", stiffness: 170, damping: 27, mass: 0.9, velocity,
    });
  }, [bounds, reduce, liquidOn, x]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, startX: e.clientX, startVal: x.get(), lastX: e.clientX, lastT: performance.now(), v: 0, moved: 0 };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    d.moved = Math.max(d.moved, Math.abs(dx));
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.v = 0.75 * d.v + 0.25 * ((e.clientX - d.lastX) / dt) * 1000; // px/s, smoothed
    d.lastX = e.clientX; d.lastT = now;
    let next = d.startVal + dx;
    /* 5. rubber banding: past either edge, pull at half speed */
    if (next > 0) next = next * 0.5;
    else if (next < bounds.min) next = bounds.min + (next - bounds.min) * 0.5;
    x.set(next);
  };
  const endDrag = (e: React.PointerEvent) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    suppressClick.current = d.moved > 6;
    /* 4. momentum projection: flick speed decides the landing card */
    const projected = x.get() + d.v * 0.28;
    snapTo(projected, d.v);
  };

  const cards = projects;
  return (
    <section aria-label="Flagship reel" className="relative py-16" data-testid="momentum-rail-section">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-[#E0A93E]">Flick — the flagship reel</p>
        <h2 className="mt-3 text-5xl font-bold tracking-tight sm:text-7xl">
          SIDEWAYS <span className="font-display font-normal italic text-[#E0A93E]">through production</span>
        </h2>
        <p className="mt-3 max-w-xl text-white/60">
          Drag or flick the cards — the rail projects your momentum to the landing card,
          and past the edge it rubber-bands back. Arrow keys work too.
        </p>
      </div>
      <div ref={viewRef} data-testid="momentum-rail" data-index={index}
        role="region" aria-roledescription="carousel" aria-label="Flagship projects carousel"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); snapTo(bounds.offsets[Math.min(index + 1, bounds.offsets.length - 1)]); }
          if (e.key === "ArrowLeft") { e.preventDefault(); snapTo(bounds.offsets[Math.max(index - 1, 0)]); }
        }}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove}
        onPointerUp={endDrag} onPointerCancel={endDrag}
        onClickCapture={(e) => { if (suppressClick.current) { e.preventDefault(); e.stopPropagation(); suppressClick.current = false; } }}
        className="mt-10 cursor-grab touch-pan-y select-none overflow-hidden active:cursor-grabbing">
        <motion.div ref={trackRef} style={{ x }} data-testid="momentum-track"
          className="flex w-max gap-6 px-5 sm:px-10">
          {cards.map((p, i) => (
            <article key={p.id} aria-label={`${p.name}, card ${i + 1} of ${cards.length + 1}`}
              className="liquid-glass group relative w-[82vw] shrink-0 overflow-hidden rounded-[28px] p-8 sm:w-[520px]">
              <p aria-hidden className="absolute -right-2 top-2 select-none text-[150px] font-bold leading-none text-white/[0.05]">
                {String(i + 1).padStart(2, "0")}
              </p>
              <p className="relative flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">
                {p.live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#22C55E]" aria-hidden />}{p.badge}
              </p>
              <h3 className="relative mt-16 text-4xl font-bold tracking-tight sm:text-5xl">{p.name}</h3>
              <p className="relative mt-4 max-w-md leading-[1.65] text-white/70">{p.summary}</p>
              <p className="relative mt-4 font-mono text-[11px] text-white/45">{p.stack.slice(0, 5).join(" · ")}</p>
              <button onClick={() => openProject(p)} data-testid={`rail-open-${p.id}`}
                className="relative mt-8 rounded-full bg-[#E0A93E] px-5 py-2.5 text-sm font-semibold text-black transition hover:scale-[1.04] active:scale-95">
                Open case study
              </button>
            </article>
          ))}
          <article className="flex w-[82vw] shrink-0 flex-col justify-center rounded-[28px] border border-dashed border-[#E0A93E]/40 p-8 sm:w-[420px]">
            <p className="font-display text-4xl italic leading-tight">More builds below ↓</p>
            <a href="#universe" className="mt-6 w-max rounded-full border border-[#E0A93E] px-5 py-2.5 text-sm font-medium text-[#E0A93E] transition hover:bg-[#E0A93E] hover:text-black">
              Other builds
            </a>
          </article>
        </motion.div>
      </div>
      <div className="mx-auto mt-6 flex max-w-7xl items-center gap-2 px-5 sm:px-10" aria-hidden>
        {bounds.offsets.map((_, i) => (
          <span key={i} className={`h-1.5 rounded-full transition-all duration-300 ${i === index ? "w-8 bg-[#E0A93E]" : "w-1.5 bg-white/25"}`} />
        ))}
        <span className="ml-3 font-mono text-[11px] tabular-nums text-white/50">{index + 1} / {bounds.offsets.length}</span>
      </div>
      <p className="sr-only" aria-live="polite">Card {index + 1} of {bounds.offsets.length}</p>
    </section>
  );
}

/* ---------- 9 + 10. Hold to confirm → island morph ---------- */
export function HoldToCopyEmail() {
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [island, setIsland] = useState<"hidden" | "card" | "pill">("hidden");
  const raf = useRef(0);
  const start = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const confirm = useCallback(async () => {
    await copyText(profile.email);
    setProgress(0);
    setIsland("card");
    timers.current.forEach(clearTimeout);
    timers.current = [
      setTimeout(() => setIsland("pill"), 3400),
      setTimeout(() => setIsland("hidden"), 4300),
    ];
  }, []);
  useEffect(() => () => { cancelAnimationFrame(raf.current); timers.current.forEach(clearTimeout); }, []);

  const beginHold = () => {
    cancelAnimationFrame(raf.current);
    start.current = performance.now() - progress * 1000;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / 1000);
      setProgress(p);
      if (p >= 1) { void confirm(); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const endHold = () => {
    cancelAnimationFrame(raf.current);
    if (progress >= 1) return;
    /* early release drains the fill */
    const from = progress; const t0 = performance.now();
    const drain = (now: number) => {
      const p = Math.max(0, from - (now - t0) / 320);
      setProgress(p);
      if (p > 0) raf.current = requestAnimationFrame(drain);
    };
    raf.current = requestAnimationFrame(drain);
  };

  return (
    <>
      <button type="button" data-testid="hold-copy-email"
        aria-label={`Hold for one second to copy email address ${profile.email}. Keyboard: press Enter to copy immediately.`}
        onPointerDown={(e) => { if (e.pointerType === "mouse" && e.button !== 0) return; beginHold(); }}
        onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
        onClick={(e) => { if (e.detail === 0) void confirm(); /* keyboard path stays one-press */ }}
        onContextMenu={(e) => e.preventDefault()}
        className="liquid-glass relative inline-flex touch-none select-none items-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-sm font-medium text-white">
        <span aria-hidden data-testid="hold-fill"
          className="absolute inset-0 origin-left bg-[#E0A93E]"
          style={{ transform: `scaleX(${progress})` }} />
        <span className={`relative inline-flex items-center gap-2 ${progress > 0.45 ? "text-[#0A0F1E]" : ""}`}>
          <Copy size={15} aria-hidden />
          {progress > 0 && progress < 1 ? "Keep holding…" : "Hold to copy email"}
        </span>
      </button>

      {/* 10. island grows into a live card, then shrinks back */}
      <AnimatePresence>
        {island !== "hidden" && (
          <motion.div data-testid="island" role="status" aria-live="polite"
            initial={reduce ? { opacity: 0 } : { opacity: 0, width: 150, height: 40, borderRadius: 999 }}
            animate={island === "card"
              ? { opacity: 1, width: "min(400px, 94vw)", height: 96, borderRadius: 30 }
              : { opacity: 1, width: 190, height: 42, borderRadius: 999 }}
            exit={{ opacity: 0, width: 120, height: 36, borderRadius: 999 }}
            transition={reduce ? { duration: 0.01 } : { type: "spring", stiffness: 340, damping: 30 }}
            className="liquid-glass liquid-solid fixed left-0 right-0 top-20 z-[90] mx-auto overflow-hidden">
            <div className="flex h-full items-center gap-3 px-5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#22C55E]/20 text-[#4ADE80]">
                <Check size={17} aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">Email copied</span>
                {island === "card" && (
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}
                    className="block truncate text-[13px] text-white/65">
                    {profile.email}
                  </motion.span>
                )}
              </span>
              {island === "card" && (
                <a href={`mailto:${profile.email}`} aria-label="Write an email now"
                  className="ml-auto grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E0A93E] text-[#0A0F1E]">
                  <Mail size={16} aria-hidden />
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
