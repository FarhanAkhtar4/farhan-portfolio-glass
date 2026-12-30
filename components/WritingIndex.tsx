"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { allTags, posts, readingMinutes } from "@/content/posts";

export default function WritingIndex() {
  const [tag, setTag] = useState("All");
  const [q, setQ] = useState("");
  const visible = useMemo(() => posts.filter((p) =>
    (tag === "All" || p.tags.includes(tag)) &&
    `${p.title} ${p.description} ${p.tags.join(" ")}`.toLowerCase().includes(q.toLowerCase())
  ), [tag, q]);

  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">Field Notes</p>
      <h1 className="mt-3 font-display text-[44px] leading-none">Writing</h1>
      <p className="mt-4 max-w-xl leading-[1.65] text-muted">
        Engineering notes from building Twiggy Genie, ClipForge AI, and PaceCheck — architecture decisions, constraints, and honest status.
      </p>

      <div className="mt-9 flex items-center gap-3 border-b border-hairline pb-3">
        <Search size={16} className="shrink-0 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} data-testid="writing-search"
          placeholder="Search notes by keyword…" aria-label="Search Field Notes"
          className="w-full min-w-0 bg-transparent text-base placeholder:text-muted focus:outline-none" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2" role="group" aria-label="Filter notes by tag">
        {allTags.map((t) => (
          <button key={t} onClick={() => setTag(t)} aria-pressed={tag === t} data-testid={`writing-tag-${t}`}
            className={`pb-0.5 text-sm ${tag === t ? "font-semibold underline underline-offset-4" : "text-muted hover:text-ink"}`}>
            {t}
          </button>
        ))}
        <span className="font-mono text-[11px] tabular-nums text-muted" data-testid="writing-count">{visible.length} of {posts.length} notes</span>
      </div>

      <div className="mt-8 border-t border-hairline">
        {visible.map((p) => (
          <article key={p.slug} className="grid grid-cols-[76px_minmax(0,1fr)] items-baseline gap-x-4 border-b border-hairline py-6 sm:grid-cols-[96px_minmax(0,1fr)]">
            <span className="font-mono text-xs tabular-nums text-muted">
              {new Date(`${p.date}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[26px] leading-snug">
                <Link href={`/writing/${p.slug}`} className="hover:underline hover:underline-offset-4">{p.title}</Link>
              </h2>
              <p className="mt-2 leading-[1.65] text-muted">{p.description}</p>
              <p className="mt-3 flex flex-wrap gap-x-4 font-mono text-[11px] tabular-nums text-muted">
                {p.tags.map((t) => (
                  <button key={t} onClick={() => setTag(t)} className="hover:text-ink hover:underline hover:underline-offset-4">{t}</button>
                ))}
                <span>{readingMinutes(p)} min read</span>
              </p>
            </div>
          </article>
        ))}
        {visible.length === 0 && (
          <p className="border-b border-hairline py-8 text-muted">No notes match “{q}”{tag !== "All" ? ` in ${tag}` : ""} yet.</p>
        )}
      </div>
    </main>
  );
}
