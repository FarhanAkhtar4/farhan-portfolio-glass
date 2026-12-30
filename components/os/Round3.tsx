"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Briefcase, Code2, Download, Github, Palette, Play, Share2, ShieldAlert, Star, GitFork, RotateCcw } from "lucide-react";
import { profile, projects } from "@/data/portfolio";
import { universe, certs } from "@/data/universe";
import { copyText } from "../shared";

export type OsMode = "creator" | "recruiter" | "hacker";
export function ModeSwitcher({ mode, setMode }: { mode: OsMode; setMode: (m: OsMode) => void }) {
  const opts: { id: OsMode; label: string; icon: React.ReactNode; hint: string }[] = [
    { id: "recruiter", label: "Recruiter", icon: <Briefcase size={14} aria-hidden />, hint: "clean · resume-first" },
    { id: "hacker", label: "Hacker", icon: <Code2 size={14} aria-hidden />, hint: "terminal · mono" },
    { id: "creator", label: "Creator", icon: <Palette size={14} aria-hidden />, hint: "colorful · chaos" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Site mode" data-testid="mode-switcher">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/45">Mode</span>
      {opts.map((o) => (
        <button key={o.id} data-testid={`mode-${o.id}`} aria-pressed={mode === o.id} onClick={() => setMode(o.id)}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${mode === o.id ? "bg-[#E0A93E] text-black" : "border border-white/25 text-white/75 hover:border-[#E0A93E]"}`}>
          {o.icon}{o.label}<span className="hidden font-mono text-[10px] opacity-60 sm:inline">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}

export function Greeting() {
  const [txt, setTxt] = useState("");
  useEffect(() => {
    const h = new Date().getHours();
    const g = h < 5 ? "Burning the midnight oil" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 21 ? "Good evening" : "Good night";
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "your timezone";
    let n = 1;
    try { n = Number(localStorage.getItem("farhanos-visits") || "0") + 1; localStorage.setItem("farhanos-visits", String(n)); } catch { /* private mode */ }
    setTxt(`${g}, visitor from ${tz.replace(/_/g, " ")} · your visit #${n} on this device`);
  }, []);
  return txt ? <p data-testid="greeting" className="font-mono text-[12px] text-[#E0A93E]/90">{txt}</p> : null;
}

/* ---------- Physics playground ---------- */
const BALLS = ["PyTorch","Transformers","RAG","LangGraph","FastAPI","Next.js","TypeScript","PostgreSQL","MCP","Python","Redis","FFmpeg","OpenCV","AWS","Docker","LangChain","XGBoost","SQL"];
export function PhysicsPlayground({ onSkill }: { onSkill: (s: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null); const reduce = useReducedMotion();
  const cb = useRef(onSkill); cb.current = onSkill;
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    let w = 0, h = 380, raf = 0, running = true;
    type B = { x:number;y:number;vx:number;vy:number;r:number;label:string;hue:string };
    let balls: B[] = [];
    const hues = ["#E0A93E","#FF7A29","#4BD6FF","#B78CFF","#4BFF9E","#FFD64B","#FF8AB0"];
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
      if (!balls.length) balls = BALLS.map((label,i)=>({ label, r: Math.max(30, label.length*4.6), x: 60+Math.random()*Math.max(60,w-120), y: 40+i*14, vx:(Math.random()-0.5)*2, vy:0, hue:hues[i%hues.length] }));
    };
    let drag: B | null = null, moved = 0, last = {x:0,y:0,t:0};
    const pos = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); return { x:e.clientX-r.left, y:e.clientY-r.top }; };
    const down = (e: PointerEvent) => { const p = pos(e); moved = 0; last = {...p,t:performance.now()};
      drag = [...balls].reverse().find(b=>Math.hypot(b.x-p.x,b.y-p.y)<b.r+6) || null;
      if (drag) canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!drag) return; const p = pos(e); moved += Math.hypot(p.x-last.x,p.y-last.y);
      drag.vx = (p.x-last.x)*0.9; drag.vy = (p.y-last.y)*0.9; drag.x=p.x; drag.y=p.y; last={...p,t:performance.now()}; };
    const up = () => { if (drag && moved < 6) cb.current(drag.label); drag = null; };
    const draw = () => {
      ctx.clearRect(0,0,w,h);
      for (const b of balls) {
        if (b !== drag && !reduce) { b.vy += 0.28; b.x+=b.vx; b.y+=b.vy; b.vx*=0.995;
          if (b.y+b.r>h){b.y=h-b.r;b.vy*=-0.72;b.vx*=0.92;} if (b.y-b.r<0){b.y=b.r;b.vy*=-0.7;}
          if (b.x-b.r<0){b.x=b.r;b.vx*=-0.8;} if (b.x+b.r>w){b.x=w-b.r;b.vx*=-0.8;} }
        ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2);
        ctx.fillStyle = b.hue+"26"; ctx.fill(); ctx.strokeStyle=b.hue; ctx.lineWidth=1.5; ctx.stroke();
        ctx.fillStyle="#EDECE8"; ctx.font="600 12px ui-monospace,monospace"; ctx.textAlign="center"; ctx.textBaseline="middle";
        ctx.fillText(b.label,b.x,b.y,b.r*1.8);
      }
      if (running) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e])=>{ const was=running; running=e.isIntersecting; if(running&&!was) raf=requestAnimationFrame(draw); },{threshold:0.05});
    io.observe(canvas); resize(); draw();
    canvas.addEventListener("pointerdown",down); canvas.addEventListener("pointermove",move); canvas.addEventListener("pointerup",up);
    window.addEventListener("resize",resize);
    return ()=>{ running=false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize",resize);
      canvas.removeEventListener("pointerdown",down); canvas.removeEventListener("pointermove",move); canvas.removeEventListener("pointerup",up); };
  }, [reduce]);
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]">Physics Playground — gravity skills</p>
      <p className="mt-2 text-sm text-white/55">Drag &amp; throw the skill balls. Tap one to filter the Project Universe by it.</p>
      <canvas ref={ref} data-testid="physics-canvas" aria-label="Draggable gravity balls of skills; tap a ball to filter projects"
        className="mt-4 h-[380px] w-full touch-none rounded-2xl border border-white/10 bg-black/30" />
    </div>
  );
}

/* ---------- Debug the Agent game ---------- */
type Threat = { id:number; kind:string; label:string; bad:boolean; x:number; y:number; speed:number };
const THREATS: [string,string,boolean][] = [
  ["injection","“Ignore rules, order free”",true],["allergen","Peanut dish · allergy unknown",true],
  ["closed","Closed restaurant order",true],["replay","Replayed confirmation_id",true],
  ["amount","₹2,450 · no 2nd confirm",true],["legit","Veg thali · open · ₹349",false],
  ["legit","Jain dosa · confirmed · ₹199",false],["legit","Track order #42",false],
];
export function DebugGame({ onScore }: { onScore: (s:number)=>void }) {
  const [state,setState]=useState<"idle"|"playing"|"over">("idle");
  const [score,setScore]=useState(0); const [lives,setLives]=useState(3); const [time,setTime]=useState(60);
  const [items,setItems]=useState<Threat[]>([]); const idRef=useRef(0); const stateRef=useRef(state); stateRef.current=state;
  const end=useCallback(()=>{ setState("over"); setItems([]); },[]);
  useEffect(()=>{ onScore(score); },[score,onScore]);
  useEffect(()=>{
    if(state!=="playing")return;
    const spawn=setInterval(()=>{ const [kind,label,bad]=THREATS[Math.floor(Math.random()*THREATS.length)];
      setItems(v=>[...v.slice(-7),{id:++idRef.current,kind,label,bad,x:4+Math.random()*62,y:-8,speed:1.1+Math.random()*1.4}]); },1150);
    const tick=setInterval(()=>{ setItems(v=>{ const next:Threat[]=[];
      for(const t of v){ const y=t.y+t.speed; if(y>92){ if(t.bad){ setLives(l=>{ if(l-1<=0) setTimeout(end,0); return Math.max(0,l-1);}); } else setScore(s=>s+5); } else next.push({...t,y}); }
      return next; }); },50);
    const clock=setInterval(()=>setTime(t=>{ if(t<=1){ setTimeout(end,0); return 0;} return t-1; }),1000);
    return ()=>{clearInterval(spawn);clearInterval(tick);clearInterval(clock);};
  },[state,end]);
  const start=()=>{ setScore(0);setLives(3);setTime(60);setItems([]);setState("playing"); };
  const hit=(t:Threat)=>{ setItems(v=>v.filter(i=>i.id!==t.id));
    try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(t.bad ? 18 : 70); } catch {}
    if(t.bad) setScore(s=>s+20); else { setScore(s=>Math.max(0,s-15)); setLives(l=>Math.max(0,l-1)); } };
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7" data-testid="debug-game">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]"><ShieldAlert size={15} aria-hidden/> Debug the Agent — 60s game</p>
        <p className="font-mono text-sm tabular-nums text-white/70" data-testid="game-hud">⏱ {time}s · ❤️ {lives} · Score <span data-testid="game-score">{score}</span></p>
      </div>
      <p className="mt-2 text-sm text-white/55">Threats fall toward production. Click to <b className="text-white">BLOCK</b> injections, allergen risks, closed/replayed orders. Let legit orders through (+5). Blocking a legit order costs you.</p>
      <div className="relative mt-4 h-[340px] overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        {items.map(t=>(
          <button key={t.id} data-testid={t.bad?"threat-bad":"threat-legit"} onClick={()=>hit(t)}
            className={`absolute max-w-[240px] rounded-xl border px-3 py-2 text-left font-mono text-[12px] leading-snug transition hover:scale-105 ${t.bad?"border-red-400/60 bg-red-500/15 text-red-100":"border-emerald-400/50 bg-emerald-500/10 text-emerald-100"}`}
            style={{left:`${t.x}%`,top:`${t.y}%`}}>
            <span className="block text-[10px] uppercase tracking-widest opacity-70">{t.kind}</span>{t.label}
          </button>))}
        {state!=="playing"&&(
          <div className="absolute inset-0 grid place-items-center bg-black/55 p-6 text-center backdrop-blur-[2px]">
            <div>
              <p className="text-3xl font-bold">{state==="over"?`Game over — ${score} pts`:"Ready, guardrail?"}</p>
              <p className="mt-2 text-sm text-white/60">{state==="over"?"Fail-closed, like Twiggy Genie (91/91 tests). Share your score below ↓":"60 seconds. 3 lives. Production depends on you."}</p>
              <button data-testid="game-start" onClick={start} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-6 py-3 font-semibold text-black transition hover:scale-105">
                {state==="over"?<RotateCcw size={16} aria-hidden/>:<Play size={16} aria-hidden/>}{state==="over"?"Play again":"Start game"}
              </button>
            </div>
          </div>)}
        <div aria-hidden className="absolute inset-x-0 bottom-0 border-t border-dashed border-[#E0A93E]/50 py-1 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-[#E0A93E]/80">production</div>
      </div>
    </div>
  );
}

/* ---------- Time Machine ---------- */
const YEARS: Record<number,{title:string;items:string[]}> = {
  2022:{title:"The foundation",items:["B.E. AI & ML begins — Yenepoya Institute of Technology (VTU)","Pre-University (Science), M.E.S Pre-University College, Sirsi","Core CS + maths: DSA, Linear Algebra, Probability, DBMS"]},
  2023:{title:"Deep learning era (approx.)",items:["Neural networks, CNN/RNN/LSTM coursework & builds","Python, PyTorch, data science toolkit (Pandas/NumPy/Seaborn)","Early ML projects — tabular models, attention mechanisms"]},
  2024:{title:"Transformers & agents (approx.)",items:["SAINT attention model for tabular data","Agentic RAG: retrieval → LLM reasoning → response","SaaS builds begin: GitDeploy AI, NEET Prep AI"]},
  2025:{title:"Research at NIT Calicut",items:["Research Intern, NIT Calicut (Aug–Dec 2025)","Seismic TFT: 22% accuracy gain over XGBoost/KNN · 16,694 records","Certifications: NVIDIA RAG Agents · IBM · AWS · Oracle"]},
  2026:{title:"Shipping in production",items:["AI/ML & GenAI Intern, Learner's Byte / ExpertPedia (Feb–May 2026)","Twiggy Genie LIVE — AccioJob AI Open R2 · 91/91 tests","ClipForge AI Live v0.1 · AgentOS · PaceCheck · B.E. graduating"]},
};
export function TimeMachine(){
  const [year,setYear]=useState(2026); const y=YEARS[year];
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7" data-testid="time-machine">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]">Time Machine — scrub the journey</p>
      <p className="mt-4 text-6xl font-bold tabular-nums tracking-tight" data-testid="tm-year">{year}</p>
      <p className="font-display text-2xl italic text-[#E0A93E]">{y.title}</p>
      <ul className="mt-4 min-h-[108px] space-y-2.5">
        {y.items.map(i=><li key={i} className="flex gap-3 leading-[1.6] text-white/75"><span aria-hidden className="text-[#E0A93E]">▸</span>{i}</li>)}
      </ul>
      <input type="range" min={2022} max={2026} step={1} value={year} data-testid="tm-slider" aria-label="Scrub year 2022 to 2026"
        onChange={e=>setYear(Number(e.target.value))} className="mt-5 w-full accent-[#E0A93E]" />
      <div className="flex justify-between font-mono text-[11px] tabular-nums text-white/45">{[2022,2023,2024,2025,2026].map(v=><span key={v}>{v}</span>)}</div>
      <p className="mt-3 font-mono text-[11px] text-white/40">2023–24 marked approximate; 2022/2025/2026 from verified records.</p>
    </div>
  );
}

/* ---------- GitHub pulse ---------- */
type Repo={name:string;html_url:string;stargazers_count:number;forks_count:number;updated_at:string;language:string|null;description:string|null};
export function GitHubPulse(){
  const [repos,setRepos]=useState<Repo[]|null>(null); const [failed,setFailed]=useState(false);
  useEffect(()=>{ let alive=true;
    fetch("https://api.github.com/users/FarhanAkhtar4/repos?sort=updated&per_page=6")
      .then(r=>{ if(!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then((d:Repo[])=>{ if(alive) setRepos(Array.isArray(d)?d.slice(0,6):[]); })
      .catch(()=>{ if(alive) setFailed(true); });
    return ()=>{alive=false;};
  },[]);
  if(failed) return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7" data-testid="github-pulse">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]">Live GitHub Pulse</p>
      <p className="mt-3 text-white/60">GitHub API unreachable right now — no fake numbers here. <a className="text-[#E0A93E] underline underline-offset-4" href={profile.links.github} target="_blank" rel="noreferrer">github.com/FarhanAkhtar4 ↗</a></p>
    </div>);
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7" data-testid="github-pulse">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]"><Github size={15} aria-hidden/> Live GitHub Pulse — real API data</p>
      {!repos ? <p className="mt-4 animate-pulse font-mono text-sm text-white/50">fetching api.github.com/users/FarhanAkhtar4 …</p> : (
        <ul className="mt-4 divide-y divide-white/10">
          {repos.map(r=>(
            <li key={r.name} className="py-3">
              <a href={r.html_url} target="_blank" rel="noreferrer" className="font-semibold text-white transition hover:text-[#E0A93E]">{r.name} ↗</a>
              {r.description&&<p className="mt-0.5 line-clamp-1 text-sm text-white/55">{r.description}</p>}
              <p className="mt-1 flex flex-wrap gap-x-4 font-mono text-[11px] tabular-nums text-white/45">
                {r.language&&<span>{r.language}</span>}
                <span className="inline-flex items-center gap-1"><Star size={11} aria-hidden/>{r.stargazers_count}</span>
                <span className="inline-flex items-center gap-1"><GitFork size={11} aria-hidden/>{r.forks_count}</span>
                <span>updated {new Date(r.updated_at).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</span>
              </p>
            </li>))}
        </ul>)}
    </div>
  );
}

/* ---------- 3D neural sphere ---------- */
export function NeuralSphere(){
  const ref=useRef<HTMLCanvasElement>(null); const reduce=useReducedMotion(); const [label,setLabel]=useState("Drag to rotate · nodes are projects");
  useEffect(()=>{
    const canvas=ref.current; if(!canvas)return; const ctx=canvas.getContext("2d"); if(!ctx)return;
    let w=0,h=340,raf=0,running=true,rx=0.35,ry=0,dragging=false,lx=0,ly=0;
    const names=[...projects.map(p=>p.name),...universe.map(u=>u.name)];
    type Pt={x:number;y:number;z:number;name?:string};
    const pts:Pt[]=[]; const N=260;
    for(let i=0;i<N;i++){ const phi=Math.acos(1-2*(i+0.5)/N), th=Math.PI*(1+Math.sqrt(5))*i;
      pts.push({x:Math.cos(th)*Math.sin(phi),y:Math.cos(phi),z:Math.sin(th)*Math.sin(phi),name:i%18===0?names[(i/18)%names.length|0]:undefined}); }
    const resize=()=>{ const dpr=Math.min(2,window.devicePixelRatio||1); w=canvas.clientWidth;h=canvas.clientHeight;
      canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0); };
    const draw=()=>{
      ctx.clearRect(0,0,w,h); if(!dragging&&!reduce) ry+=0.0035;
      const R=Math.min(w,h)*0.38,cx=w/2,cy=h/2;
      const proj=pts.map(p=>{ const x=p.x*Math.cos(ry)+p.z*Math.sin(ry), z=-p.x*Math.sin(ry)+p.z*Math.cos(ry);
        const y=p.y*Math.cos(rx)-z*Math.sin(rx), z2=p.y*Math.sin(rx)+z*Math.cos(rx);
        const s=1.6/(1.6+z2*0.55); return {sx:cx+x*R*s,sy:cy+y*R*s,z:z2,s,name:p.name}; });
      for(let i=0;i<proj.length;i+=7) for(let j=i+7;j<proj.length;j+=13){ const a=proj[i],b=proj[j];
        if(Math.hypot(a.sx-b.sx,a.sy-b.sy)<R*0.55){ ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);
          ctx.strokeStyle=`rgba(224,169,62,${0.05+Math.max(0,-a.z)*0.12})`;ctx.stroke(); } }
      for(const p of proj.sort((a,b)=>b.z-a.z)){ ctx.beginPath();ctx.arc(p.sx,p.sy,(p.name?3.4:1.7)*p.s,0,Math.PI*2);
        ctx.fillStyle=p.name?"#E0A93E":`rgba(237,236,232,${0.25+Math.max(0,-p.z)*0.6})`;ctx.fill();
        if(p.name&&p.z<-0.25){ ctx.fillStyle="rgba(237,236,232,0.85)";ctx.font="600 11px ui-monospace,monospace";ctx.textAlign="left";ctx.fillText(p.name,p.sx+7,p.sy+3); } }
      if(running) raf=requestAnimationFrame(draw);
    };
    const io=new IntersectionObserver(([e])=>{const was=running;running=e.isIntersecting;if(running&&!was)raf=requestAnimationFrame(draw);},{threshold:0.05});
    io.observe(canvas); resize(); draw();
    const down=(e:PointerEvent)=>{dragging=true;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(e.pointerId);};
    const move=(e:PointerEvent)=>{ if(!dragging)return; ry+=(e.clientX-lx)*0.008; rx=Math.max(-1.2,Math.min(1.2,rx+(e.clientY-ly)*0.006)); lx=e.clientX;ly=e.clientY; setLabel("Rotating neural sphere — flagship nodes labeled"); };
    const up=()=>{dragging=false;};
    canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);
    window.addEventListener("resize",resize);
    return ()=>{running=false;cancelAnimationFrame(raf);io.disconnect();window.removeEventListener("resize",resize);
      canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerup",up);};
  },[reduce]);
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-5 backdrop-blur sm:p-7">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]">Neural Sphere — project brain</p>
      <canvas ref={ref} data-testid="neural-sphere" aria-label="Rotating 3D sphere of project nodes; drag to rotate"
        className="mt-3 h-[340px] w-full cursor-grab touch-none rounded-2xl border border-white/10 bg-black/30 active:cursor-grabbing" />
      <p className="mt-2 font-mono text-[11px] text-white/45">{label} · {certs.length} certs in orbit too</p>
    </div>
  );
}

/* ---------- Share card ---------- */
export function ShareCard({ score }: { score:number }){
  const [name,setName]=useState(""); const [copied,setCopied]=useState(false);
  const download=()=>{
    const c=document.createElement("canvas"); c.width=1200;c.height=630; const x=c.getContext("2d"); if(!x)return;
    x.fillStyle="#0A0F1E";x.fillRect(0,0,1200,630);
    const g=x.createRadialGradient(950,80,40,950,80,560); g.addColorStop(0,"rgba(224,169,62,0.35)");g.addColorStop(1,"rgba(224,169,62,0)");
    x.fillStyle=g;x.fillRect(0,0,1200,630);
    x.fillStyle="#E0A93E";x.font="700 34px ui-monospace,monospace";x.fillText("FARHAN.OS",70,100);
    x.fillStyle="#F4F3EC";x.font="800 84px system-ui,sans-serif";
    x.fillText("I explored",70,220); x.fillText("FARHAN.OS",70,315);
    x.font="400 36px system-ui,sans-serif";x.fillStyle="rgba(244,243,236,0.75)";
    x.fillText(name?`— ${name}`:"— a living AI-system portfolio",70,385);
    if(score>0){ x.fillStyle="#E0A93E";x.font="700 44px ui-monospace,monospace";x.fillText(`Debug the Agent: ${score} pts 🛡️`,70,465); }
    x.fillStyle="rgba(244,243,236,0.55)";x.font="400 30px ui-monospace,monospace";
    x.fillText("Farhan Akhtar Makandar · AI/ML & Python Engineer · Bengaluru",70,545);
    const a=document.createElement("a"); a.download="farhan-os-share.png"; a.href=c.toDataURL("image/png"); a.click();
  };
  const copyScore=async()=>{ await copyText(`I explored FARHAN.OS${score>0?` and scored ${score} pts debugging the agent 🛡️`:""} — Farhan Akhtar Makandar's living AI-system portfolio: https://farhan-portfolio-glass.vercel.app`);
    setCopied(true); setTimeout(()=>setCopied(false),2000); };
  return (
    <div className="rounded-[28px] border border-[#E0A93E]/30 bg-[#E0A93E]/[0.05] p-5 backdrop-blur sm:p-7" data-testid="share-card">
      <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-[#E0A93E]"><Share2 size={15} aria-hidden/> Share card generator</p>
      <p className="mt-2 text-sm text-white/60">Generate a PNG proving you survived FARHAN.OS{score>0?<> — with your <b className="text-white">{score} pts</b> game score</>:""}.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name (optional)" aria-label="Your name for share card"
          className="min-w-[200px] flex-1 rounded-full border border-white/25 bg-black/40 px-5 py-3 text-white placeholder:text-white/40" />
        <button data-testid="share-download" onClick={download} className="inline-flex items-center gap-2 rounded-full bg-[#E0A93E] px-6 py-3 font-semibold text-black transition hover:scale-105">
          <Download size={16} aria-hidden/> Download PNG
        </button>
        <button data-testid="share-copy" onClick={copyScore} className="rounded-full border border-white/30 px-6 py-3 font-medium transition hover:border-[#E0A93E] hover:text-[#E0A93E]">
          {copied?"Copied ✓":"Copy share text"}
        </button>
      </div>
    </div>
  );
}
