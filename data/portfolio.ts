export const profile = {
  name: "Farhan Akhtar Makandar",
  headline: "AI/ML & Python Software Engineer",
  intro:
    "I build reliable AI agents, backend APIs, and full-stack tools. B.E. AI & ML graduate in Bengaluru.",
  subheadline:
    "Building production-ready agentic AI systems, RAG pipelines, and full-stack FastAPI + Next.js applications.",
  location: "Bengaluru, Karnataka, India",
  openTo:
    "Open to Bengaluru, Hyderabad, Chennai, Pune, Noida/Gurugram, and global opportunities",
  availability:
    "Immediately available for entry-level / fresher IT, AI/ML, GenAI, Python Developer, SDE, Data Analytics, and Quality Engineering roles",
  email: "farhan7860122@gmail.com",
  phone: "+91 7349123558",
  resumePath: "/resume/Farhan_Akhtar_Resume.pdf",
  links: {
    github: "https://github.com/FarhanAkhtar4",
    linkedin: "https://www.linkedin.com/in/farhanmakandar1",
    portfolio: "https://farhan-portfolio-gilt.vercel.app/",
  },
  languages: ["English", "Hindi", "Kannada", "Urdu"],
  education: {
    degree: "B.E. Artificial Intelligence & Machine Learning",
    period: "2022–26",
    school: "Yenepoya Institute of Technology (YIT) / VTU",
  },
  certifications: ["NVIDIA DLI RAG Agents", "AWS", "IBM"],
};

export type Project = {
  id: string;
  year: string;
  name: string;
  badge: string;
  status: string;
  live?: boolean;
  summary: string;
  stack: string[];
  tags: string[];
  links?: { label: string; href: string }[];
  problem: string;
  constraints: string[];
  decisions: string[];
  proof: string[];
};

export const projects: Project[] = [
  {
    id: "twiggy-genie",
    year: "2026",
    tags: ["AI Agents", "Backend", "MCP"],
    name: "Twiggy Genie",
    badge: "Live · AccioJob India AI Open R2",
    status: "Live",
    live: true,
    summary:
      "Full-stack MCP food-ordering AI agent with fail-closed SQL guardrails (91/91 pytest).",
    stack: ["FastAPI", "PostgreSQL 16", "MCP 1.30.0", "Next.js (App Router)", "Tailwind CSS", "Pytest"],
    links: [
      { label: "Live Demo", href: "https://twiggy-genie-peach.vercel.app" },
      { label: "API Health", href: "https://twiggy-genie-api-9fz9.onrender.com/healthz" },
      { label: "GitHub", href: "https://github.com/FarhanAkhtar4/twiggy-genie" },
    ],
    problem:
      "An agent that orders food spends real money and touches allergen safety. Prompt-level instructions to a probabilistic model are requests, not guarantees — the safety rules had to live below the model, in deterministic code.",
    constraints: [
      "AccioJob India AI Open Round 2 build: FastAPI + PostgreSQL 16, seeded with 120 restaurants, 3,000 dishes, and 40 sample intents.",
      "Stateless Streamable HTTP /mcp server (MCP 1.30.0, Bearer JWT) exposing exactly 8 tools: search_restaurants, get_menu, add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order.",
      "No session state where a safety rule can quietly drift — each call re-derives constraints from the authenticated user and the database.",
    ],
    decisions: [
      "Fail-closed SQL predicates: allergen data that is NULL is excluded, never assumed safe; diet hierarchy veg / jain / eggetarian / nonveg enforced in the query.",
      "Closed-restaurant blocking server-side, prompt-injection sanitization of data text before it reaches the model.",
      "Single-use confirmation_id with optimistic cart_version locking; second explicit confirmation above ₹2,000.",
      "Next.js frontend streams over SSE with collapsible tool-call traces, so every tool the agent runs is visible.",
    ],
    proof: ["91/91 backend pytest tests passing; clean frontend production build.", "Live on Vercel with a public API health endpoint."],
  },
  {
    id: "clipforge",
    year: "2026",
    tags: ["Architecture", "Backend", "Media"],
    name: "ClipForge AI",
    badge: "Live · v0.1",
    status: "Live · v0.1",
    live: true,
    summary:
      "Hybrid cloud-local SaaS turning long videos into 9:16 captioned shorts.",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Faster-Whisper", "Ollama", "OpenCV", "MediaPipe", "FFmpeg"],
    links: [{ label: "Live Demo", href: "https://clipforge-web-orcin.vercel.app/" }],
    problem:
      "Turning long-form video into captioned 9:16 shorts needs transcription, analysis, and rendering — heavy media work that is expensive to run entirely in the cloud and hard to share entirely locally.",
    constraints: [
      "Real hardware: RTX 2050 with 4 GB VRAM and 16 GB RAM — transcription, language, and vision models cannot all be resident at once.",
      "Hosted on free-tier Render; first API request after idle may take ~30–60s to wake.",
    ],
    decisions: [
      "Hybrid split: Next.js + TypeScript + FastAPI + PostgreSQL + Redis cloud control plane for accounts and jobs; outbound-only local processing agent (Faster-Whisper, Ollama, OpenCV, MediaPipe, FFmpeg) for the heavy lifting.",
      "Sequential model loading — one heavy model resident at a time — with graceful CPU fallback instead of failed jobs.",
      "Honest v0.1 status: a working product, not a finished platform.",
    ],
    proof: ["Live · v0.1 in production on Vercel + Render.", "No GitHub link while the repository is private."],
  },
  {
    id: "agentos",
    year: "2026",
    tags: ["AI Agents", "Backend"],
    name: "AgentOS",
    badge: "Featured",
    status: "Featured",
    summary: "Multi-agent SaaS platform (5 workflow modules, 12 REST APIs).",
    stack: ["Python", "FastAPI", "LangGraph", "REST APIs"],
    problem:
      "Agent workflows tend to sprawl into one-off scripts. AgentOS packages them as a multi-agent SaaS platform with defined workflow modules behind a REST surface.",
    constraints: ["5 workflow modules exposed through 12 REST APIs."],
    decisions: ["Python + FastAPI service layer with LangGraph for agent workflow orchestration."],
    proof: ["5 workflow modules, 12 REST APIs."],
  },
  {
    id: "pacecheck",
    year: "2026",
    tags: ["Architecture", "Product"],
    name: "PaceCheck",
    badge: "V1 Architecture",
    status: "V1 Architecture",
    summary:
      "Pre-edit structural video linter for talking-head YouTube Shorts.",
    stack: ["Next.js 14 (App Router)", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Celery", "AWS S3", "FFmpeg", "Librosa", "OpenCV"],
    problem:
      "Creators rewatch raw talking-head takes to find pacing problems. PaceCheck is deliberately a structural linter, not a video editor: it flags where the problems are before the edit begins.",
    constraints: [
      "V1 Architecture stage — design specified, not live in production.",
      "Analysis is queued work, not request-response: upload, jobs run, flags come back.",
    ],
    decisions: [
      "Detects silences >300ms and visual static >3s without scene change; Whisper transcripts aligned to the take.",
      "Timestamped flags export as JSON or Premiere Pro XML, meeting editors in their existing workflow.",
      "Planned stack: Next.js 14 App Router, TypeScript, FastAPI, PostgreSQL, Redis, Celery, AWS S3, FFmpeg, Librosa, OpenCV.",
    ],
    proof: ["Thresholds and exports decided in the V1 architecture; status stated honestly."],
  },
];

export const experience = [
  {
    year: "2026",
    role: "AI/ML & Generative AI Intern",
    org: "Learner's Byte / ExpertPedia",
    period: "Feb–May 2026",
    points: ["Applied Generative AI and AI/ML engineering internship."],
  },
  {
    year: "2025",
    role: "Research Intern",
    org: "NIT Calicut",
    period: "Aug–Dec 2025",
    points: [
      "ML Systems, Deep Learning, Agentic AI & RAG; seismic time-series modeling with a 22% accuracy gain over XGBoost/KNN across 16,694 records.",
    ],
  },
];

export const skills: { category: string; items: string[] }[] = [
  { category: "AI & Agents", items: ["PyTorch", "Deep Learning", "Agentic AI", "LangGraph", "RAG Pipelines", "MCP", "CUDA"] },
  { category: "Backend & Data", items: ["Python", "FastAPI", "REST APIs", "PostgreSQL", "SQL", "MySQL", "Redis", "Node.js/Express"] },
  { category: "Frontend", items: ["Next.js", "TypeScript", "Tailwind CSS", "SSE Streaming"] },
  { category: "Infra & Media", items: ["AWS", "Docker (workflow)", "FFmpeg", "OpenCV", "Pytest"] },
];
