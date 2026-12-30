"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Briefcase, Copy, Download, FileText, FolderGit2, Home, Moon, Search, Sun } from "lucide-react";
import { profile, projects, type Project } from "@/data/portfolio";
import { posts } from "@/content/posts";
import { Drawer, Toast, copyText } from "./shared";

type ShellCtx = { openProject: (p: Project) => void; toast: (m: string) => void };
const Ctx = createContext<ShellCtx>({ openProject: () => {}, toast: () => {} });
export const useShell = () => useContext(Ctx);

type Action = { id: string; label: string; hint: string; icon: React.ReactNode; run: () => void };

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState<Project | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [palette, setPalette] = useState(false);
  const [active, setActive] = useState("");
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
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => { setPalette(false); }, [pathname]);

  // Scroll-spy for home sections
  useEffect(() => {
    if (pathname !== "/") { setActive(pathname.startsWith("/writing") ? "Writing" : pathname === "/resume" ? "Resume" : ""); return; }
    const ids = ["projects", "experience"];
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id === "projects" ? "Projects" : "Experience"); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [pathname]);

  const toggleReading = useCallback(() => {
    const cur = localStorage.getItem("reading-mode") === "paper" ? "glass" : "paper";
    localStorage.setItem("reading-mode", cur);
    window.dispatchEvent(new CustomEvent("reading-mode", { detail: cur }));
    toast(cur === "paper" ? "Paper Light reading mode" : "Glass Dark reading mode");
  }, [toast]);

  const actions: Action[] = useMemo(() => [
    { id: "home", label: "Home", hint: "Page", icon: <Home size={16} />, run: () => router.push("/") },
    { id: "projects", label: "Projects", hint: "Section", icon: <FolderGit2 size={16} />, run: () => router.push("/#projects") },
    { id: "writing", label: "Writing — Field Notes", hint: "Page", icon: <BookOpen size={16} />, run: () => router.push("/writing") },
    { id: "experience", label: "Experience", hint: "Section", icon: <Briefcase size={16} />, run: () => router.push("/#experience") },
    { id: "resume", label: "Resume", hint: "Page", icon: <FileText size={16} />, run: () => router.push("/resume") },
    ...projects.map((p) => ({
      id: `proj-${p.id}`, label: `${p.name} — Architecture`, hint: "Project drawer",
      icon: <FolderGit2 size={16} />, run: () => setDrawer(p),
    })),
    ...posts.map((p) => ({
      id: `post-${p.slug}`, label: p.title, hint: "Field Note",
      icon: <BookOpen size={16} />, run: () => router.push(`/writing/${p.slug}`),
    })),
    { id: "email", label: "Copy email address", hint: profile.email, icon: <Copy size={16} />, run: async () => { await copyText(profile.email); toast("Email copied to clipboard"); } },
    { id: "reading", label: "Toggle Light/Dark reading mode", hint: "Glass Dark / Paper Light", icon: <Sun size={16} />, run: toggleReading },
    { id: "download", label: "Download Resume PDF", hint: "Farhan_Akhtar_Makandar_Resume.pdf", icon: <Download size={16} />, run: () => {
      const a = document.createElement("a");
      a.href = profile.resumePath; a.download = "Farhan_Akhtar_Makandar_Resume.pdf";
      document.body.appendChild(a); a.click(); a.remove();
    } },
  ], [router, toast, toggleReading]);

  const nav = [
    { label: "Projects", href: "/#projects" },
    { label: "Writing", href: "/writing" },
    { label: "Experience", href: "/#experience" },
    { label: "Resume", href: "/resume" },
  ];

  return (
    <Ctx.Provider value={{ openProject, toast }}>
      <Toast msg={toastMsg} />
      <Drawer project={drawer} onClose={() => setDrawer(null)} />
      {palette && <Palette actions={actions} onClose={() => setPalette(false)} />}
      <header className="no-print fixed inset-x-0 top-3 z-50 px-3 sm:top-5 sm:px-6">
        <nav aria-label="Primary" className="glass mx-auto flex max-w-shell items-center justify-between gap-2 rounded-full py-2.5 pl-3 pr-2.5 sm:pl-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Farhan Akhtar Makandar — home">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-mono text-sm font-bold text-canvas">FA</span>
            <span className="hidden font-medium lg:block">Farhan Akhtar Makandar</span>
          </Link>
          <div className="flex items-center gap-3 text-[13px] text-slate-300 sm:gap-6 sm:text-sm">
            {nav.map((n) => (
              <Link key={n.label} href={n.href} aria-current={active === n.label ? "true" : undefined}
                className={`relative py-1 hover:text-ink ${n.label === "Experience" ? "hidden sm:block" : ""} ${active === n.label ? "text-ink" : ""}`}>
                {n.label}
                {active === n.label && <span className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded bg-accent" aria-hidden />}
              </Link>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button onClick={() => setPalette(true)} aria-label="Open command palette (Command K)"
              className="glass glass-hover inline-flex items-center gap-1.5 rounded-full px-3 py-2 font-mono text-xs text-slate-300">
              <Search size={14} aria-hidden /> <span className="hidden sm:inline">⌘K</span>
            </button>
            <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-sm font-semibold text-canvas hover:bg-white sm:px-4">
              <Download size={15} aria-hidden /> <span className="hidden md:inline">Download PDF</span><span className="md:hidden">PDF</span>
            </a>
          </div>
        </nav>
      </header>
      {children}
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
      <button aria-label="Close command palette" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="glass-modal relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <Search size={18} className="shrink-0 text-muted" aria-hidden />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(i + 1, filtered.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(i - 1, 0)); }
              else if (e.key === "Enter") { e.preventDefault(); choose(filtered[idx]); }
              else if (e.key === "Escape") onClose();
            }}
            placeholder="Jump to a section, project, or Field Note…"
            aria-label="Search commands" data-testid="palette-input"
            className="w-full min-w-0 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none" />
          <kbd className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 font-mono text-[11px] text-muted">esc</kbd>
        </div>
        <ul role="listbox" aria-label="Commands" className="max-h-[50vh] overflow-y-auto p-2">
          {filtered.map((a, i) => (
            <li key={a.id}>
              <button role="option" aria-selected={idx === i} data-testid={`palette-item-${a.id}`}
                onMouseEnter={() => setIdx(i)} onClick={() => choose(a)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left ${idx === i ? "bg-white/[0.08]" : ""}`}>
                <span className="shrink-0 text-accent">{a.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.label}</span>
                  <span className="block truncate text-xs text-muted">{a.hint}</span>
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

export { Moon };
