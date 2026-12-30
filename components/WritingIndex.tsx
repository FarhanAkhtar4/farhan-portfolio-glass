"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import { allTags, posts, readingMinutes } from "@/content/posts";

export default function WritingIndex() {
  const [tag, setTag] = useState("All");
  const [q, setQ] = useState("");
  const reduce = useReducedMotion();
  const visible = useMemo(() => posts.filter((p) =>
    (tag === "All" || p.tags.includes(tag)) &&
    `${p.title} ${p.description} ${p.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())
  ), [tag, q]);

  return (
    <main className="mx-auto max-w-shell px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <p className="font-mono text-xs uppercase tracking-widest text-accent">Field Notes</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Writing</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-300">
        Engineering notes from building Twiggy Genie, ClipForge AI, and PaceCheck — architecture decisions, constraints, and honest status.
      </p>

      <div className="glass mt-9 flex items-center gap-3 rounded-full px-5 py-3.5">
        <Search size={18} className="shrink-0 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} data-testid="writing-search"
          placeholder="Search notes by keyword…" aria-label="Search Field Notes"
          className="w-full min-w-0 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter notes by tag">
        {allTags.map((t) => (
          <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t} data-testid={`writing-tag-${t}`}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition-colors ${tag === t ? "border-accent/60 bg-white/[0.08] text-ink" : "border-white/10 text-slate-300 hover:bg-white/[0.07]"}`}>
            {t}
          </button>
        ))}
        <span className="ml-1 font-mono text-xs text-muted" data-testid="writing-count">{visible.length} of {posts.length} notes</span>
      </div>

      <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <motion.article key={p.slug} layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: reduce ? 0 : 0.25 }} className="glass glass-hover flex flex-col rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap gap-1.5">
                {p.tags.map((t) => (
                  <button key={t} onClick={() => setTag(t)} className="rounded-full border border-accent/30 px-2.5 py-0.5 font-mono text-[11px] text-accent hover:bg-white/[0.07]">{t}</button>
                ))}
              </div>
              <h2 className="mt-4 text-xl font-semibold leading-snug sm:text-2xl">
                <Link href={`/writing/${p.slug}`} className="hover:text-accent">{p.title}</Link>
              </h2>
              <p className="mt-2.5 flex-1 leading-relaxed text-slate-300">{p.description}</p>
              <p className="mt-5 flex items-center justify-between font-mono text-xs text-muted">
                <span>{readingMinutes(p)} min read</span>
                <Link href={`/writing/${p.slug}`} className="inline-flex items-center gap-1 text-accent">Read note <ArrowRight size={13} aria-hidden /></Link>
              </p>
            </motion.article>
          ))}
        </AnimatePresence>
        {visible.length === 0 && (
          <p className="glass rounded-3xl p-6 text-slate-300 md:col-span-2">No notes match “{q}”{tag !== "All" ? ` in ${tag}` : ""} yet.</p>
        )}
      </motion.div>
    </main>
  );
}
