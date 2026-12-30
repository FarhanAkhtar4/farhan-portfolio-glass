"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { profile, projects, type Project } from "@/data/portfolio";
import { posts } from "@/content/posts";
import { Drawer, Toast, copyText } from "./shared";

type Theme = "dark" | "light";
type ShellCtx = { openProject: (p: Project) => void; toast: (m: string) => void; theme: Theme; toggleTheme: () => void };
const Ctx = createContext<ShellCtx>({ openProject: () => {}, toast: () => {}, theme: "dark", toggleTheme: () => {} });
export const useShell = () => useContext(Ctx);

type Action = { id: string; label: string; hint: string; run: () => void };

const NAV = [
  { label: "Index", href: "/#index", id: "index" },
  { label: "Work", href: "/#work", id: "work" },
  { label: "Writing", href: "/writing", id: "writing" },
  { label: "Experience", href: "/#experience", id: "experience" },
  { label: "Resume", href: "/resume", id: "resume" },
];

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState<Project | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [palette, setPalette] = useState(false);
  const [active, setActive] = useState("index");
  const [theme, setTheme] = useState<Theme>("dark");
  const pathname = usePathname();
  const router = useRouter();
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  }, []);
  const openProject = useCallback((p: Project) => setDrawer(p), []);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.dataset.theme = saved;
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((cur) => {
      const next: Theme = cur === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      localStorage.setItem("theme", next);
      return next;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { setPalette(false); }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") {
      setActive(pathname.startsWith("/writing") ? "writing" : pathname === "/resume" ? "resume" : "index");
      return;
    }
    const ids = ["index", "work", "writing", "experience"];
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-30% 0px -60% 0px" }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [pathname]);

  const actions: Action[] = useMemo(() => [
    { id: "index", label: "Index", hint: "Section", run: () => router.push("/#index") },
    { id: "work", label: "Work", hint: "Section", run: () => router.push("/#work") },
    { id: "writing", label: "Writing — Field Notes", hint: "Page", run: () => router.push("/writing") },
    { id: "experience", label: "Experience", hint: "Section", run: () => router.push("/#experience") },
    { id: "resume", label: "Resume", hint: "Page", run: () => router.push("/resume") },
    ...projects.map((p) => ({
      id: `proj-${p.id}`, label: `${p.name} — Case Study`, hint: p.badge,
      run: () => setDrawer(p),
    })),
    ...posts.map((p) => ({
      id: `post-${p.slug}`, label: p.title, hint: "Field Note",
      run: () => router.push(`/writing/${p.slug}`),
    })),
    { id: "theme", label: "Toggle Dark Graphite / Paper Light theme", hint: "Theme", run: toggleTheme },
    { id: "email", label: "Copy email address", hint: profile.email, run: async () => { await copyText(profile.email); toast("Email copied to clipboard"); } },
    { id: "download", label: "Download Resume PDF", hint: "Farhan_Akhtar_Makandar_Resume.pdf", run: () => {
      const a = document.createElement("a");
      a.href = profile.resumePath; a.download = "Farhan_Akhtar_Makandar_Resume.pdf";
      document.body.appendChild(a); a.click(); a.remove();
    } },
  ], [router, toast, toggleTheme]);

  const copyEmail = async () => { await copyText(profile.email); toast("Email copied to clipboard"); };

  // Lenis smooth scroll (skipped for reduced motion)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; let lenis: { raf: (t: number) => void; destroy: () => void } | null = null;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.09, anchors: true });
      const loop = (t: number) => { lenis?.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }).catch(() => {});
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);

  if (pathname === "/") {
    return (
      <Ctx.Provider value={{ openProject, toast, theme, toggleTheme }}>
        <Toast msg={toastMsg} />
        <Drawer project={drawer} onClose={() => setDrawer(null)} />
        {palette && <Palette actions={actions} onClose={() => setPalette(false)} />}
        <header className="no-print fixed inset-x-0 top-0 z-[60]">
          <div className="mx-auto mt-3 flex max-w-6xl items-center justify-between gap-3 px-3 sm:px-6">
            <Link href="/" aria-label="Farhan Akhtar Makandar — home"
              className="rounded-full border border-white/15 bg-black/45 px-4 py-2 font-display text-lg italic text-[#F4F3EC] backdrop-blur-xl">
              Farhan<span className="text-[#D6FF4B]">✳</span>
            </Link>
            <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full border border-white/15 bg-black/45 p-1.5 text-sm text-white/75 backdrop-blur-xl md:flex">
              {[["Work", "/#work"], ["Writing", "/writing"], ["Experience", "/#experience"], ["Resume", "/resume"]].map(([l, h]) => (
                <Link key={l} href={h} className="rounded-full px-3.5 py-1.5 transition hover:bg-white/10 hover:text-white">{l}</Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button onClick={() => setPalette(true)} aria-label="Open command palette (Command K)"
                className="rounded-full border border-white/15 bg-black/45 px-4 py-2 font-mono text-xs text-white/80 backdrop-blur-xl transition hover:border-[#D6FF4B] hover:text-[#D6FF4B]">⌘K</button>
              <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
                className="rounded-full bg-[#D6FF4B] px-4 py-2 text-sm font-semibold text-black transition hover:scale-[1.04]">PDF ↓</a>
            </div>
          </div>
        </header>
        {children}
      </Ctx.Provider>
    );
  }

  return (
    <Ctx.Provider value={{ openProject, toast, theme, toggleTheme }}>
      <Toast msg={toastMsg} />
      <Drawer project={drawer} onClose={() => setDrawer(null)} />
      {palette && <Palette actions={actions} onClose={() => setPalette(false)} />}

      <div className="shell-grid mx-auto grid max-w-shell gap-10 px-5 pb-28 pt-10 sm:px-8 lg:grid-cols-[290px_minmax(0,720px)] lg:gap-14 lg:pb-16 lg:pt-16">
        {/* Left sticky rail */}
        <aside className="no-print min-w-0 lg:sticky lg:top-16 lg:self-start" aria-label="Profile">
          <Link href="/" className="font-display text-[34px] leading-[1.08]" aria-label="Farhan Akhtar Makandar — home">
            Farhan Akhtar<br />Makandar
          </Link>
          <p className="mt-3 text-[15px] font-medium">{profile.headline}</p>
          <p className="mt-3 max-w-[290px] text-[15px] leading-[1.65] text-muted">{profile.intro}</p>
          <p className="mt-4 flex items-center gap-2 font-mono text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-live" aria-hidden />
            Open to roles · Immediate
          </p>

          <nav aria-label="Primary" className="mt-10 hidden lg:block">
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <Link href={n.href} aria-current={active === n.id ? "true" : undefined}
                    className={`group flex items-center gap-3 py-1.5 text-[15px] transition-opacity ${active === n.id ? "font-medium" : "text-muted hover:text-ink"}`}>
                    <span aria-hidden className={`h-px bg-ink transition-all ${active === n.id ? "w-8" : "w-4 opacity-40 group-hover:w-6"}`} />
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-hairline pt-5 text-sm lg:mt-14">
            <button onClick={() => setPalette(true)} aria-label="Open command palette (Command K)" className="text-muted hover:text-ink">
              <span className="font-mono text-xs">⌘K</span> Search
            </button>
            <button onClick={toggleTheme} data-testid="theme-toggle" aria-label="Toggle theme" className="text-muted hover:text-ink">
              {theme === "dark" ? "Paper Light" : "Dark Graphite"}
            </button>
            <a href={profile.links.github} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">GitHub</a>
            <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="text-muted hover:text-ink">LinkedIn</a>
            <button onClick={copyEmail} className="text-muted hover:text-ink">Copy Email</button>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" className="font-medium hover:underline hover:underline-offset-4">PDF ↓</a>
          </div>
        </aside>

        <div className="print-main min-w-0">{children}</div>
      </div>

      {/* Mobile floating glass dock */}
      <nav aria-label="Primary mobile" className="glass no-print fixed inset-x-3 bottom-3 z-50 flex items-center justify-between rounded-full px-2 py-1.5 lg:hidden">
        {NAV.map((n) => (
          <Link key={n.id} href={n.href} aria-current={active === n.id ? "true" : undefined}
            className={`rounded-full px-2.5 py-1.5 text-[13px] ${active === n.id ? "bg-ink font-medium text-canvas" : "text-muted"}`}>
            {n.label}
          </Link>
        ))}
        <button onClick={() => setPalette(true)} aria-label="Open command palette (Command K)" className="rounded-full px-2.5 py-1.5 font-mono text-[13px] text-muted">⌘K</button>
      </nav>
    </Ctx.Provider>
  );
}

function Palette({ actions, onClose }: { actions: Action[]; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const filtered = actions.filter((a) => `${a.label} ${a.hint}`.toLowerCase().includes(q.toLowerCase()));
  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => { setIdx(0); }, [q]);
  const choose = (a?: Action) => { if (!a) return; onClose(); a.run(); };
  return (
    <div className="no-print fixed inset-0 z-[80] p-3 pt-[12vh] sm:p-6 sm:pt-[14vh]" role="dialog" aria-modal="true" aria-label="Command palette">
      <button aria-label="Close command palette" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="glass relative mx-auto w-full max-w-xl overflow-hidden rounded-2xl">
        <div className="flex items-center gap-3 border-b border-hairline px-5 py-4">
          <Search size={17} className="shrink-0 text-muted" aria-hidden />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, filtered.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); choose(filtered[idx]); }
              else if (e.key === "Escape") onClose();
            }}
            placeholder="Jump to a section, project, or Field Note…"
            aria-label="Search commands" data-testid="palette-input"
            className="w-full min-w-0 bg-transparent text-base placeholder:text-muted focus:outline-none" />
          <kbd className="shrink-0 rounded border border-hairline px-1.5 py-0.5 font-mono text-[11px] text-muted">esc</kbd>
        </div>
        <ul role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.map((a, i) => (
            <li key={a.id}>
              <button role="option" aria-selected={idx === i} data-testid={`palette-item-${a.id}`}
                onMouseEnter={() => setIdx(i)} onClick={() => choose(a)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left ${idx === i ? "bg-surface" : ""}`}>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.label}</span>
                  <span className="block truncate font-mono text-[11px] text-muted">{a.hint}</span>
                </span>
                {idx === i && <ArrowRight size={15} className="shrink-0 text-muted" aria-hidden />}
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted">No matches for “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}
