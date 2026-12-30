"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Link2, Moon, Sun } from "lucide-react";
import { headingId, posts, readingMinutes, type Post } from "@/content/posts";
import { copyText } from "./shared";
import { useShell } from "./SiteShell";

function CodeBlock({ lang, code, paper }: { lang: string; code: string; paper: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`relative my-6 overflow-hidden rounded-2xl border ${paper ? "border-slate-300 bg-slate-100" : "border-white/10 bg-black/40"}`}>
      <div className={`flex items-center justify-between px-4 py-2 font-mono text-[11px] ${paper ? "text-slate-600" : "text-muted"}`}>
        <span>{lang}</span>
        <button data-testid="code-copy" aria-label="Copy code"
          onClick={async () => { await copyText(code); setDone(true); setTimeout(() => setDone(false), 2000); }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 ${paper ? "border-slate-400 text-slate-800 hover:bg-white" : "border-white/15 text-slate-200 hover:bg-white/[0.07]"}`}>
          {done ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />} {done ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className={`overflow-x-auto px-4 pb-4 font-mono text-[13px] leading-relaxed ${paper ? "text-slate-900" : "text-slate-200"}`}>{code}</pre>
    </div>
  );
}

export default function Article({ post }: { post: Post }) {
  const { toast } = useShell();
  const [progress, setProgress] = useState(0);
  const [paper, setPaper] = useState(false);
  const [activeId, setActiveId] = useState("");
  const [tocOpen, setTocOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  const headings = useMemo(() => post.blocks.filter((b) => b.type === "h2").map((b) => (b as { text: string }).text), [post]);
  const idx = posts.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx < posts.length - 1 ? posts[idx + 1] : null;

  useEffect(() => {
    setPaper(localStorage.getItem("reading-mode") === "paper");
    const onMode = (e: Event) => setPaper((e as CustomEvent).detail === "paper");
    window.addEventListener("reading-mode", onMode);
    return () => window.removeEventListener("reading-mode", onMode);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setProgress(total > 0 ? done / total : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) setActiveId(e.target.id); }),
      { rootMargin: "-20% 0px -70% 0px" }
    );
    headings.forEach((h) => { const el = document.getElementById(headingId(h)); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [headings]);

  const setMode = (p: boolean) => {
    setPaper(p);
    localStorage.setItem("reading-mode", p ? "paper" : "glass");
  };

  const sheet = paper
    ? "bg-white text-slate-900 border-slate-200"
    : "glass text-slate-200";
  const muted = paper ? "text-slate-700" : "text-muted";
  const accent = paper ? "text-sky-800" : "text-accent";
  const body = paper ? "text-slate-800" : "text-slate-300";

  const toc = (
    <ul className="space-y-1">
      {headings.map((h) => (
        <li key={h}>
          <a href={`#${headingId(h)}`} onClick={() => setTocOpen(false)}
            aria-current={activeId === headingId(h) ? "true" : undefined}
            className={`block rounded-xl px-3 py-2 text-sm leading-snug transition-colors ${
              activeId === headingId(h)
                ? paper ? "bg-slate-100 font-semibold text-sky-900" : "bg-white/[0.08] font-semibold text-ink"
                : paper ? "text-slate-700 hover:bg-slate-100" : "text-slate-300 hover:bg-white/[0.05]"
            }`}>
            {h}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="no-print fixed inset-x-0 top-0 z-[60] h-[3px] bg-white/[0.06]" aria-hidden>
        <div data-testid="reading-progress" className="h-full bg-accent transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
      </div>
      <main className="mx-auto max-w-shell px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
        <Link href="/writing" className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-ink">
          <ArrowLeft size={15} aria-hidden /> All Field Notes
        </Link>
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[240px_1fr]">
          {/* TOC: sticky desktop, accordion mobile */}
          <aside className={`no-print rounded-3xl border p-4 lg:sticky lg:top-28 ${paper ? "border-slate-200 bg-white" : "glass"}`} aria-label="Table of contents">
            <button className="flex w-full items-center justify-between font-mono text-xs uppercase tracking-widest lg:pointer-events-none"
              onClick={() => setTocOpen((v) => !v)} aria-expanded={tocOpen} data-testid="toc-toggle">
              <span className={accent}>Contents</span>
              <ChevronDown size={15} className={`lg:hidden ${tocOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>
            <nav className={`mt-3 ${tocOpen ? "block" : "hidden"} lg:block`} aria-label="Article sections">{toc}</nav>
          </aside>

          <article ref={articleRef} data-testid="article-sheet" className={`min-w-0 rounded-3xl border p-6 sm:p-10 ${sheet}`}>
            <div className="flex flex-wrap gap-1.5">
              {post.tags.map((t) => (
                <span key={t} className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${paper ? "border-sky-800/40 text-sky-800" : "border-accent/30 text-accent"}`}>{t}</span>
              ))}
            </div>
            <h1 className={`mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl ${paper ? "text-slate-900" : "text-ink"}`}>{post.title}</h1>
            <p className={`mt-3 text-lg leading-relaxed ${body}`}>{post.description}</p>
            <div className={`mt-6 flex flex-wrap items-center gap-2.5 border-y py-4 ${paper ? "border-slate-200" : "border-white/10"}`}>
              <span className={`font-mono text-xs ${muted}`}>{readingMinutes(post)} min read · Field Notes</span>
              <span className="flex-1" />
              <button data-testid="reading-toggle" onClick={() => setMode(!paper)} aria-pressed={paper}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm ${paper ? "border-slate-400 text-slate-900 hover:bg-slate-100" : "border-white/15 text-slate-200 hover:bg-white/[0.07]"}`}>
                {paper ? <Moon size={14} aria-hidden /> : <Sun size={14} aria-hidden />}
                {paper ? "Glass Dark" : "Paper Light"}
              </button>
              <button data-testid="copy-link" onClick={async () => { await copyText(window.location.href); toast("Link copied to clipboard"); }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm ${paper ? "border-slate-400 text-slate-900 hover:bg-slate-100" : "border-white/15 text-slate-200 hover:bg-white/[0.07]"}`}>
                <Link2 size={14} aria-hidden /> Copy Link
              </button>
            </div>

            {post.blocks.map((b, i) => {
              if (b.type === "h2") return (
                <h2 key={i} id={headingId(b.text)} className={`mt-10 scroll-mt-32 text-2xl font-bold tracking-tight ${paper ? "text-slate-900" : "text-ink"}`}>{b.text}</h2>
              );
              if (b.type === "p") return <p key={i} className={`mt-4 leading-[1.85] ${body}`}>{b.text}</p>;
              if (b.type === "list") return (
                <ul key={i} className={`mt-4 list-disc space-y-2.5 pl-6 leading-[1.75] ${body}`}>
                  {b.items.map((it) => <li key={it.slice(0, 32)}>{it}</li>)}
                </ul>
              );
              return <CodeBlock key={i} lang={b.lang} code={b.code} paper={paper} />;
            })}

            <nav aria-label="More Field Notes" className={`mt-14 grid gap-4 border-t pt-8 sm:grid-cols-2 ${paper ? "border-slate-200" : "border-white/10"}`}>
              {prev ? (
                <Link href={`/writing/${prev.slug}`} className={`rounded-2xl border p-5 ${paper ? "border-slate-300 hover:bg-slate-50" : "border-white/10 hover:bg-white/[0.05]"}`}>
                  <span className={`inline-flex items-center gap-1 font-mono text-xs ${muted}`}><ArrowLeft size={13} aria-hidden /> Previous Note</span>
                  <span className={`mt-2 block font-semibold leading-snug ${paper ? "text-slate-900" : "text-ink"}`}>{prev.title}</span>
                </Link>
              ) : <span />}
              {next && (
                <Link href={`/writing/${next.slug}`} className={`rounded-2xl border p-5 text-right ${paper ? "border-slate-300 hover:bg-slate-50" : "border-white/10 hover:bg-white/[0.05]"}`}>
                  <span className={`inline-flex items-center gap-1 font-mono text-xs ${muted}`}>Next Note <ArrowRight size={13} aria-hidden /></span>
                  <span className={`mt-2 block font-semibold leading-snug ${paper ? "text-slate-900" : "text-ink"}`}>{next.title}</span>
                </Link>
              )}
            </nav>
          </article>
        </div>
      </main>
    </>
  );
}
