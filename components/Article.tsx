"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, Link2 } from "lucide-react";
import { headingId, posts, readingMinutes, type Post } from "@/content/posts";
import { copyText } from "./shared";
import { useShell } from "./SiteShell";

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="my-7 border border-hairline bg-surface">
      <div className="flex items-center justify-between border-b border-hairline px-4 py-2 font-mono text-[11px] text-muted">
        <span>{lang}</span>
        <button data-testid="code-copy" aria-label="Copy code"
          onClick={async () => { await copyText(code); setDone(true); setTimeout(() => setDone(false), 2000); }}
          className="inline-flex items-center gap-1.5 hover:text-ink">
          {done ? <Check size={13} aria-hidden /> : <Copy size={13} aria-hidden />} {done ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[13px] leading-relaxed">{code}</pre>
    </div>
  );
}

export default function Article({ post }: { post: Post }) {
  const { toast, theme, toggleTheme } = useShell();
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const [tocOpen, setTocOpen] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  const headings = useMemo(() => post.blocks.filter((b) => b.type === "h2").map((b) => (b as { text: string }).text), [post]);
  const idx = posts.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx < posts.length - 1 ? posts[idx + 1] : null;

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

  const toc = (
    <ul className="space-y-1 border-l border-hairline">
      {headings.map((h) => (
        <li key={h}>
          <a href={`#${headingId(h)}`} onClick={() => setTocOpen(false)}
            aria-current={activeId === headingId(h) ? "true" : undefined}
            className={`-ml-px block border-l py-1.5 pl-4 text-sm leading-snug ${
              activeId === headingId(h) ? "border-ink font-medium" : "border-transparent text-muted hover:text-ink"
            }`}>
            {h}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <div className="no-print fixed inset-x-0 top-0 z-[60] h-[2px] bg-hairline" aria-hidden>
        <div data-testid="reading-progress" className="h-full bg-ink transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
      </div>
      <main>
        <Link href="/writing" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden /> All Field Notes
        </Link>

        <article ref={articleRef} data-testid="article-sheet" className="mt-8 min-w-0">
          <p className="font-mono text-[11px] tabular-nums text-muted">
            {new Date(`${post.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            {" · "}{post.tags.join(" · ")}{" · "}{readingMinutes(post)} min read
          </p>
          <h1 className="mt-4 font-display text-[40px] leading-[1.12] sm:text-[48px]">{post.title}</h1>
          <p className="mt-4 text-lg leading-[1.65] text-muted">{post.description}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-hairline py-3.5 text-sm">
            <button data-testid="reading-toggle" onClick={toggleTheme} aria-pressed={theme === "light"} className="text-muted hover:text-ink">
              {theme === "dark" ? "Paper Light" : "Graphite Dark"}
            </button>
            <button data-testid="copy-link" onClick={async () => { await copyText(window.location.href); toast("Link copied to clipboard"); }}
              className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
              <Link2 size={13} aria-hidden /> Copy Link
            </button>
          </div>

          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_180px]">
            <div className="min-w-0">
              {post.blocks.map((b, i) => {
                if (b.type === "h2") return (
                  <h2 key={i} id={headingId(b.text)} className="mt-10 scroll-mt-10 font-display text-[28px] leading-tight">{b.text}</h2>
                );
                if (b.type === "p") return <p key={i} className="mt-4 leading-[1.65] text-muted [&>strong]:text-ink">{b.text}</p>;
                if (b.type === "list") return (
                  <ul key={i} className="mt-4 list-disc space-y-2.5 pl-5 leading-[1.65] text-muted">
                    {b.items.map((it) => <li key={it.slice(0, 32)}>{it}</li>)}
                  </ul>
                );
                return <CodeBlock key={i} lang={b.lang} code={b.code} />;
              })}
            </div>

            {/* TOC: sticky desktop, glass sheet accordion mobile */}
            <aside className="no-print order-first lg:sticky lg:top-16 lg:order-none" aria-label="Table of contents">
              <div className="glass rounded-xl p-4 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
                <button className="flex w-full items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-muted lg:pointer-events-none"
                  onClick={() => setTocOpen((v) => !v)} aria-expanded={tocOpen} data-testid="toc-toggle">
                  Contents
                  <ChevronDown size={14} className={`lg:hidden ${tocOpen ? "rotate-180" : ""}`} aria-hidden />
                </button>
                <nav className={`mt-3 ${tocOpen ? "block" : "hidden"} lg:block`} aria-label="Article sections">{toc}</nav>
              </div>
            </aside>
          </div>

          <nav aria-label="More Field Notes" className="mt-16 grid gap-6 border-t border-hairline pt-8 sm:grid-cols-2">
            {prev ? (
              <Link href={`/writing/${prev.slug}`} className="group">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted"><ArrowLeft size={12} aria-hidden /> Previous Note</span>
                <span className="mt-2 block font-display text-[21px] leading-snug group-hover:underline group-hover:underline-offset-4">{prev.title}</span>
              </Link>
            ) : <span />}
            {next && (
              <Link href={`/writing/${next.slug}`} className="group text-right">
                <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Next Note <ArrowRight size={12} aria-hidden /></span>
                <span className="mt-2 block font-display text-[21px] leading-snug group-hover:underline group-hover:underline-offset-4">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>
      </main>
    </>
  );
}
