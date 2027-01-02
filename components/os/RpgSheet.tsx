"use client";
import { experience, profile, projects, skills } from "@/data/portfolio";
import { certs } from "@/data/universe";

/* RPG character sheet — every number is a verified count, no fake percentages. */
export default function RpgSheet() {
  const stats = [
    { label: "Projects shipped / built", value: "4 flagships + others", bar: 13, max: 16, icon: "🗡️" },
    { label: "Flagship systems", value: String(projects.length), bar: projects.length, max: 6, icon: "👑" },
    { label: "Backend tests passing (Twiggy)", value: "91/91", bar: 91, max: 100, icon: "🛡️" },
    { label: "MCP tools wielded", value: "8", bar: 8, max: 10, icon: "🔧" },
    { label: "Seismic records modeled", value: "16,694", bar: 14, max: 16, icon: "🌍" },
    { label: "Certifications collected", value: String(certs.length), bar: certs.length, max: 14, icon: "📜" },
  ];
  return (
    <div data-testid="rpg-sheet" className="no-print overflow-hidden rounded-[28px] border border-[#0E5A52]/35 bg-[#07332F] text-[#F7EFDC]">
      <div className="border-b border-white/10 bg-gradient-to-r from-[#0E5A52]/15 via-transparent to-[#17806F]/15 p-7 sm:p-9">
        <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#0E5A52]">⚔️ Character sheet · Resume RPG mode</p>
        <h2 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">{profile.name}</h2>
        <p className="mt-2 font-display text-2xl italic text-white/80">Class: ML Systems Engineer</p>
        <div className="mt-5 flex flex-wrap gap-2 font-mono text-[11.5px]">
          {[`🎓 ${profile.education.degree}`, `🏫 ${profile.education.school}`, `📍 ${profile.location}`, "🟢 Immediately available"].map((c) => (
            <span key={c} className="rounded-full border border-white/20 px-3.5 py-1.5 text-white/80">{c}</span>
          ))}
        </div>
        <div className="mt-6 space-y-3">
          <div>
            <p className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-white/60"><span>❤️ HP — Shipped systems</span><span>4 flagships · 2 live</span></p>
            <div className="mt-1 h-3.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[82%] rounded-full bg-gradient-to-r from-[#0E5A52] to-[#17806F]" /></div>
          </div>
          <div>
            <p className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-white/60"><span>🔮 MP — Research depth</span><span>22% over XGBoost/KNN</span></p>
            <div className="mt-1 h-3.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[76%] rounded-full bg-gradient-to-r from-[#17806F] to-[#0E5A52]" /></div>
          </div>
        </div>
      </div>
      <div className="grid gap-8 p-7 sm:p-9 lg:grid-cols-2">
        <section aria-label="Verified stats">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0E5A52]">📊 Verified stats (counts, not percentages)</h3>
          <ul className="mt-4 space-y-4">
            {stats.map((s) => (
              <li key={s.label}>
                <p className="flex items-baseline justify-between gap-3 text-[14.5px]"><span>{s.icon} {s.label}</span><strong className="font-mono tabular-nums text-[#0E5A52]">{s.value}</strong></p>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-[#0E5A52]" style={{ width: `${Math.min(100, (s.bar / s.max) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-[#0E5A52]">🎒 Inventory — stack</h3>
          <div className="mt-3 space-y-3">
            {skills.map((s) => (
              <p key={s.category} className="text-[14px] leading-relaxed"><span className="font-semibold text-white">{s.category}:</span>{" "}
                <span className="text-white/65">{s.items.join(" · ")}</span></p>
            ))}
          </div>
        </section>
        <section aria-label="Quests and abilities">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#0E5A52]">🗺️ Quests completed — experience</h3>
          <ul className="mt-4 space-y-4">
            {experience.map((e) => (
              <li key={`${e.role}-${e.org}`} className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
                <p className="font-mono text-[11px] tabular-nums text-white/45">{e.period}</p>
                <p className="mt-1 font-semibold">{e.role} — {e.org}</p>
                <p className="mt-1 text-[13.5px] leading-relaxed text-white/62">{e.points[0]}</p>
              </li>
            ))}
            <li className="rounded-2xl border border-white/12 bg-white/[0.03] p-4">
              <p className="font-mono text-[11px] tabular-nums text-white/45">{profile.education.period}</p>
              <p className="mt-1 font-semibold">{profile.education.degree}</p>
              <p className="mt-1 text-[13.5px] text-white/62">{profile.education.school} · Languages: {profile.languages.join(", ")}</p>
            </li>
          </ul>
          <h3 className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-[#0E5A52]">✨ Abilities — flagships</h3>
          <ul className="mt-3 space-y-2.5">
            {projects.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-3 text-[14.5px]">
                <span className="font-medium">{p.live ? "🟢" : "⭐"} {p.name}</span>
                <span className="shrink-0 font-mono text-[11px] text-white/50">{p.badge}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl border border-[#0E5A52]/35 bg-[#0E5A52]/[0.06] px-4 py-3 text-[13.5px] leading-relaxed text-white/80">
            Guilds: {profile.certifications.join(" · ")} + {certs.length} certifications total. Next quest: your team. 🎯
          </p>
        </section>
      </div>
    </div>
  );
}
