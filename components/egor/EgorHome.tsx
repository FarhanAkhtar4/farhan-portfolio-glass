"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { profile, skills } from "@/data/portfolio";

/* Monochrome editorial homepage — design patterns adapted, all content Farhan's own. */

const CASES = [
  { name: "Twiggy Genie", desc: "MCP food-ordering agent. Fail-closed allergen & diet guardrails in SQL, 8 tools, SSE traces.", year: "2026", badge: "Live", href: "https://twiggy-genie-peach.vercel.app", color: "#0e7c6b", glow: "rgba(20,184,166,.45)", wide: true, glyph: "◉" },
  { name: "ClipForge AI", desc: "Long video → captioned 9:16 shorts. Hybrid cloud-local, sequential model loading.", year: "2026", badge: "Live · v0.1", href: "https://clipforge-web-orcin.vercel.app/", color: "#5b3df5", glow: "rgba(124,92,255,.45)", wide: false, glyph: "▦" },
  { name: "AgentOS", desc: "Multi-agent platform — 5 workflow modules behind 12 REST APIs.", year: "2026", badge: "Featured", href: profile.links.github, color: "#b97a12", glow: "rgba(233,163,25,.4)", wide: false, glyph: "⬡" },
  { name: "PaceCheck", desc: "Pre-edit structural linter for talking-head Shorts. Silence & static flags → JSON / Premiere XML.", year: "2026", badge: "V1 Architecture", href: "/writing", color: "#155e9c", glow: "rgba(56,150,255,.4)", wide: true, glyph: "≋" },
  { name: "Book2Buy", desc: "Travel + commerce frontend (Next.js) built with a collaborator owning the backend.", year: "2026", badge: "In progress", href: "https://book2buy-web.vercel.app", color: "#9c2b4e", glow: "rgba(244,114,182,.35)", wide: false, glyph: "✈" },
  { name: "Grounded or Not", desc: "Deterministic checker: verdicts each AI claim against a policy. 16 tests, stdlib only.", year: "2027", badge: "Open source", href: "https://github.com/FarhanAkhtar4/grounded-or-not", color: "#2e7d32", glow: "rgba(74,222,128,.35)", wide: false, glyph: "✓" },
];

const PROOF = [
  ["91/91", "backend pytest tests passing — Twiggy Genie"],
  ["+22%", "accuracy gain over XGBoost / KNN — NIT Calicut research"],
  ["16,694", "seismic records modelled"],
  ["2", "products live in production — Twiggy Genie, ClipForge"],
  ["8", "MCP tools behind Bearer JWT, stateless /mcp"],
  ["120 / 3,000", "restaurants / dishes seeded, 40 sample intents"],
];

const EXPERIENCE = [
  { org: "Learner's Byte / ExpertPedia", role: "AI/ML & Generative AI Intern", period: "Feb–May 2026", body: "Applied Generative AI and AI/ML engineering internship.", tags: ["Generative AI", "AI/ML"] },
  { org: "NIT Calicut", role: "Research Intern", period: "Aug–Dec 2025", body: "ML systems, deep learning, agentic AI and RAG. Seismic time-series modelling: 22% accuracy gain over XGBoost/KNN across 16,694 records.", tags: ["Deep Learning", "RAG", "Agentic AI"] },
  { org: "Yenepoya Institute of Technology / VTU", role: "B.E. Artificial Intelligence & Machine Learning", period: "2022–2026", body: "CGPA 7.1. Certifications: NVIDIA DLI (RAG Agents), AWS, IBM.", tags: ["NVIDIA DLI", "AWS", "IBM"] },
];

function HeroObject() {
  const mount = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const el = mount.current; if (!el) return;
    if (window.innerWidth < 768 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setFallback(true); return; }
    let dead = false, raf = 0, cleanup = () => {};
    (async () => {
      try {
        const THREE = await import("three");
        if (dead) return;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(el.clientWidth, el.clientHeight);
        el.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, .1, 100); cam.position.z = 9.2;
        const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.55, .48, 220, 36),
          new THREE.MeshStandardMaterial({ color: 0x111111, metalness: .85, roughness: .22 }));
        const wire = new THREE.Mesh(new THREE.TorusKnotGeometry(1.58, .5, 90, 18),
          new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .13 }));
        const pts = new THREE.Points(new THREE.BufferGeometry().setAttribute("position",
          new THREE.Float32BufferAttribute(Array.from({ length: 900 }, () => (Math.random() - .5) * 9), 3)),
          new THREE.PointsMaterial({ color: 0xffffff, size: .02, transparent: true, opacity: .5 }));
        scene.add(knot, wire, pts);
        const key = new THREE.PointLight(0xffffff, 90); key.position.set(4, 3, 5);
        const rim = new THREE.PointLight(0x9fd8ff, 55); rim.position.set(-5, -2, 3);
        scene.add(key, rim, new THREE.AmbientLight(0x333333));
        let tx = .35, ty = 0, drag = false, px = 0, py = 0, vx = .004;
        const down = (e: PointerEvent) => { drag = true; px = e.clientX; py = e.clientY; };
        const move = (e: PointerEvent) => { if (!drag) return; ty += (e.clientX - px) * .008; vx = (e.clientX - px) * .0006; tx += (e.clientY - py) * .005; px = e.clientX; py = e.clientY; };
        const up = () => { drag = false; };
        el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
        const loop = () => { if (!drag) ty += Math.max(vx, .0025); vx *= .96;
          knot.rotation.set(tx, ty, 0); wire.rotation.copy(knot.rotation); pts.rotation.y += .0006;
          renderer.render(scene, cam); raf = requestAnimationFrame(loop); };
        loop();
        cleanup = () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down);
          window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
          renderer.dispose(); el.innerHTML = ""; };
      } catch { setFallback(true); }
    })();
    return () => { dead = true; cleanup(); };
  }, []);
  return <div ref={mount} className="egor-hero-obj" role="img" aria-label="Abstract glowing 3D form — drag to rotate">
    {fallback && <div className="egor-poster" aria-hidden>◉</div>}</div>;
}

function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = "AI engineer building agents, RAG pipelines and full-stack products people actually use.".split(" ");
  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    (async () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const gsap = (await import("gsap")).default;
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(".egor-mword", { opacity: 1, stagger: .08, ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 45%", scrub: true } });
      });
    })();
    return () => ctx?.revert();
  }, []);
  return <section className="egor-manifesto"><p ref={ref}>
    {words.map((w, i) => <span key={i} className="egor-mword">{w} </span>)}</p></section>;
}

type Repo = { name: string; html_url: string; language: string | null; description: string | null; stargazers_count: number };
function GitHub() {
  const [stats, setStats] = useState<{ repos: number; followers: number; following: number } | null>(null);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [langs, setLangs] = useState<[string, number][]>([]);
  const [heat, setHeat] = useState<number[]>([]);
  const [err, setErr] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const [u, r, e] = await Promise.all([
          fetch("https://api.github.com/users/FarhanAkhtar4").then(x => x.json()),
          fetch("https://api.github.com/users/FarhanAkhtar4/repos?per_page=100&sort=updated").then(x => x.json()),
          fetch("https://api.github.com/users/FarhanAkhtar4/events/public?per_page=100").then(x => x.json()),
        ]);
        if (u.message || !Array.isArray(r)) throw new Error("rate");
        setStats({ repos: u.public_repos, followers: u.followers, following: u.following });
        setRepos(r.slice(0, 6));
        const m = new Map<string, number>();
        r.forEach((x: Repo) => x.language && m.set(x.language, (m.get(x.language) || 0) + 1));
        setLangs([...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5));
        const days = new Array(182).fill(0); const today = Date.now();
        if (Array.isArray(e)) e.forEach((ev: { created_at: string }) => {
          const d = Math.floor((today - +new Date(ev.created_at)) / 864e5);
          if (d >= 0 && d < 182) days[181 - d]++;
        });
        setHeat(days);
      } catch { setErr(true); }
    })();
  }, []);
  const total = langs.reduce((a, [, n]) => a + n, 0) || 1;
  return <section id="github" className="egor-sec">
    <p className="egor-idx">02 — GitHub</p>
    <h2 className="egor-h2">@FarhanAkhtar4</h2>
    {err ? <p className="egor-muted">Live GitHub data unavailable right now (API limit). <a className="egor-link" href={profile.links.github} target="_blank" rel="noreferrer">View profile ↗</a></p> : <>
      <div className="egor-statgrid">
        {[["Public repos", stats?.repos], ["Followers", stats?.followers], ["Following", stats?.following]]
          .map(([l, v]) => <div key={l as string}><strong>{v ?? "—"}</strong><span>{l}</span></div>)}
      </div>
      {heat.length > 0 && <><div className="egor-heat" aria-label="Recent public GitHub activity, last 26 weeks">
        {heat.map((n, i) => <i key={i} style={{ opacity: n === 0 ? .12 : Math.min(1, .35 + n * .25) }} />)}</div>
        <p className="egor-note">Recent public activity — GitHub events API, last 26 weeks (events only, not full contribution history).</p></>}
      {langs.length > 0 && <><div className="egor-langbar" aria-label="Languages across public repos">
        {langs.map(([l, n], i) => <i key={l} style={{ width: `${n / total * 100}%`, background: ["#fff", "#bbb", "#888", "#555", "#333"][i] }} />)}</div>
        <p className="egor-note">{langs.map(([l, n]) => `${l} ${Math.round(n / total * 100)}%`).join(" · ")} — by public repo count, live from the API.</p></>}
      <ul className="egor-rows">{repos.map(r => <li key={r.name}>
        <a href={r.html_url} target="_blank" rel="noreferrer"><span>{r.name}</span>
        <span className="egor-muted">{r.language || ""}{r.stargazers_count ? ` · ★ ${r.stargazers_count}` : ""} ↗</span></a></li>)}</ul>
    </>}
  </section>;
}

function CheckerDemo() {
  const [ans, setAns] = useState("Final-sale items and gift cards are refundable and can be returned.");
  const [out, setOut] = useState("");
  const run = () => {
    const a = ans.toLowerCase();
    const neg = /non-refundable|cannot|never|not /.test(a);
    const contra = (a.includes("refundable") && !neg) || /\b60 days\b/.test(a);
    const supported = a.includes("30 days") || a.includes("non-refundable");
    setOut(contra ? "CONTRADICTED — policy says final-sale items & gift cards are non-refundable."
      : supported ? "SUPPORTED — matches the reference policy."
      : "UNSUPPORTED — not backed by the reference policy. (Toy demo; full checker on GitHub.)");
  };
  return <div className="egor-demo">
    <label htmlFor="chk">Try the grounded checker</label>
    <textarea id="chk" value={ans} onChange={e => setAns(e.target.value)} rows={3} />
    <button className="egor-btn" onClick={run}>Check claim</button>
    {out && <p role="status" className="egor-verdict">{out}</p>}
  </div>;
}

function OrbitToy() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let raf = 0, t = 0;
    const draw = () => { t += .008; const { width: w, height: h } = cv;
      ctx.clearRect(0, 0, w, h);
      for (let ring = 1; ring <= 3; ring++) { ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, ring * 34, ring * 13, -.4, 0, 7);
        ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.stroke();
        for (let i = 0; i < ring * 4; i++) { const a = t * (1.4 - ring * .3) + i * 6.28 / (ring * 4);
          ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * ring * 34 * .92, h / 2 + Math.sin(a) * ring * 13, 2.4, 0, 7);
          ctx.fillStyle = "#fff"; ctx.fill(); } }
      raf = requestAnimationFrame(draw); };
    draw(); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} width={260} height={150} className="egor-orbit" aria-label="Orbiting particle toy" />;
}

export default function EgorHome() {
  const [hover, setHover] = useState<number | null>(null);
  const [openExp, setOpenExp] = useState(0);
  const [dock, setDock] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mark, setMark] = useState(0);
  useEffect(() => {
    const on = () => setDock(scrollY > innerHeight * .85);
    addEventListener("scroll", on, { passive: true }); on();
    return () => removeEventListener("scroll", on);
  }, []);
  const copyEmail = async () => { try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { location.href = `mailto:${profile.email}`; } };
  const letters = (s: string) => s.split("").map((c, i) =>
    <span key={i} className="egor-letter" style={{ animationDelay: `${i * 55}ms` }}>{c}</span>);

  return <main className="egor">
    <header className="egor-top">
      <span>Farhan Makandar</span><span className="egor-muted">AI/ML Engineer · Bengaluru</span>
      <nav aria-label="Sections">
        <a href="#work">Work</a><a href="#github">GitHub</a><a href="#stack">Stack</a>
        <Link href="/writing">Writing</Link>
        <a href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf">Resume ↓</a>
      </nav>
    </header>

    <section className="egor-hero" id="index">
      <h1 aria-label="Farhan Makandar">
        <span className="egor-name">{letters("Farhan")}</span>
        <HeroObject />
        <span className="egor-name egor-name-r">{letters("Makandar")}</span>
      </h1>
      <p className="egor-role">{profile.headline} — immediately available, Bengaluru / global.</p>
      <p className="egor-drag" aria-hidden>| | |&nbsp; Drag to rotate</p>
      <div className="egor-fan" aria-label="Selected cases">
        {CASES.slice(0, 4).map((c, i) => <a key={c.name} href="#work" className="egor-fan-card"
          style={{ background: c.color, transform: `rotate(${(i - 1.5) * 7}deg) translateY(${Math.abs(i - 1.5) * 8}px)` }}>
          <span>{c.glyph}</span>{c.name}</a>)}
        <span className="egor-scroll">Selected cases ↓</span>
      </div>
    </section>

    <Manifesto />

    <section id="work" className="egor-sec">
      <p className="egor-idx">00 — Selected cases</p>
      <div className="egor-cases" onMouseLeave={() => setHover(null)}>
        {CASES.map((c, i) => <article key={c.name}
          className={`egor-case ${c.wide ? "wide" : ""} ${hover !== null && hover !== i ? "dim" : ""}`}
          style={{ ["--glow" as string]: c.glow }} onMouseEnter={() => setHover(i)}>
          <div className="egor-art" style={{ background: `linear-gradient(135deg, ${c.color}, #0a0a0a 130%)` }}>
            <span className="egor-glyph" aria-hidden>{c.glyph}</span><span className="egor-badge">{c.badge}</span>
          </div>
          <div className="egor-case-body"><h3>{c.name}</h3><p>{c.desc}</p>
            <div className="egor-case-foot"><span className="egor-muted">{c.year}</span>
              <a className="egor-open" href={c.href} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>Open ↗</a></div>
          </div></article>)}
      </div>
    </section>

    <section className="egor-sec egor-proof">
      <div>
        <p className="egor-idx">01 — Proof, not awards</p>
        <div className="egor-mark" role="img" aria-label="Draggable glowing mark"
          onPointerMove={e => e.buttons && setMark(m => m + e.movementX)}
          style={{ transform: `rotateY(${mark}deg)` }}>✦</div>
        <p className="egor-note">Drag the mark. Numbers below are the real receipts.</p>
      </div>
      <ul className="egor-proofrows">{PROOF.map(([n, l]) =>
        <li key={l}><strong>{n}</strong><span>{l}</span></li>)}</ul>
    </section>

    <GitHub />

    <section id="stack" className="egor-sec">
      <p className="egor-idx">03 — Stack</p>
      {skills.map(s => <div key={s.category} className="egor-stackrow">
        <h3>{s.category}</h3>
        <div>{s.items.map(i => <span key={i} className="egor-chip">{i}</span>)}</div>
      </div>)}
    </section>

    <section id="experience" className="egor-sec">
      <p className="egor-idx">04 — Experience & education</p>
      {EXPERIENCE.map((e, i) => <div key={e.org} className="egor-acc">
        <button aria-expanded={openExp === i} onClick={() => setOpenExp(openExp === i ? -1 : i)}>
          <span className="egor-acc-org">{e.org}</span>
          <span className="egor-muted">{e.role} · {e.period} {openExp === i ? "−" : "+"}</span>
        </button>
        {openExp === i && <div className="egor-acc-body"><p>{e.body}</p>
          <div>{e.tags.map(t => <span key={t} className="egor-chip">{t}</span>)}</div></div>}
      </div>)}
    </section>

    <section className="egor-sec">
      <p className="egor-idx">05 — Experiments</p>
      <div className="egor-expgrid">
        <article className="egor-exp"><h3>Grounded checker, live</h3><CheckerDemo />
          <a className="egor-open" href="https://github.com/FarhanAkhtar4/grounded-or-not" target="_blank" rel="noreferrer">Open ↗</a></article>
        <article className="egor-exp"><h3>Orbit toy</h3><OrbitToy />
          <p className="egor-muted">Canvas particles — the playground corner.</p></article>
        <article className="egor-exp"><h3>CurioVoid</h3>
          <p className="egor-muted">Original AI facts & mysteries Shorts — “One mystery. Every day.”</p>
          <a className="egor-open" href="https://www.youtube.com/@CurioVoidShorts" target="_blank" rel="noreferrer">Open ↗</a></article>
        <article className="egor-exp"><h3>Field Notes</h3>
          <p className="egor-muted">Writing on agent guardrails, hybrid clipping, and video linting.</p>
          <Link className="egor-open" href="/writing">Open ↗</Link></article>
      </div>
    </section>

    <footer className="egor-footer">
      <div className="egor-foot-obj" aria-hidden>◉</div>
      <p className="egor-foot-name">Farhan<br />Makandar</p>
      <div className="egor-foot-cta">
        <a className="egor-btn light" href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf">Resume ↓</a>
        <button className="egor-btn" onClick={copyEmail}>{copied ? "Copied ✓" : "Copy email"}</button>
      </div>
      <p className="egor-muted">© 2027 Farhan Akhtar Makandar · Bengaluru, India</p>
      <nav aria-label="Footer"><a href={profile.links.github} target="_blank" rel="noreferrer">GitHub</a>
        <a href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <Link href="/writing">Writing</Link><Link href="/resume">Resume page</Link></nav>
    </footer>

    <div className={`egor-dock ${dock ? "show" : ""}`} aria-hidden={!dock}>
      <span className="egor-dot" aria-hidden>F</span>
      <span className="egor-dock-name">Farhan Makandar<small>AI/ML Engineer · Bengaluru</small></span>
      <a className="egor-btn light" href={profile.resumePath} download="Farhan_Akhtar_Makandar_Resume.pdf" tabIndex={dock ? 0 : -1}>Resume</a>
      <button className="egor-btn" onClick={copyEmail} tabIndex={dock ? 0 : -1}>{copied ? "Copied ✓" : "Email"}</button>
    </div>
  </main>;
}
