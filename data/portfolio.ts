export const profile = {
  name: "Farhan Akhtar Makandar",
  headline: "AI/ML & Python Software Engineer",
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
  languages: ["English (Professional)", "Hindi", "Kannada", "Urdu"],
  education: {
    degree: "B.E. in Artificial Intelligence & Machine Learning",
    period: "2022–2026",
    school: "Yenepoya Institute of Technology (YIT) / VTU",
  },
  certifications: ["NVIDIA (DLI for RAG Agents)", "AWS", "IBM"],
  snapshot: [
    "B.E. AI & ML (2022–2026)",
    "NIT Calicut Research Intern",
    "91/91 Tests Passing (Twiggy Genie)",
    "NVIDIA · AWS · IBM Certified",
  ],
};

export type Project = {
  id: string;
  name: string;
  badge: string;
  live?: boolean;
  featured?: boolean;
  summary: string;
  stack: string[];
  tags: string[];
  links?: { label: string; href: string }[];
  architecture: string[];
};

export const projects: Project[] = [
  {
    id: "twiggy-genie",
    tags: ["AI Agents", "Backend", "MCP"],
    name: "Twiggy Genie",
    badge: "Live · AccioJob India AI Open R2",
    live: true,
    featured: true,
    summary:
      "Full-stack MCP food-ordering AI agent with stateless Streamable HTTP tool server, SSE streaming chat, and fail-closed safety guardrails.",
    stack: ["FastAPI", "PostgreSQL 16", "MCP 1.30.0", "Next.js (App Router)", "Tailwind CSS", "Pytest"],
    links: [
      { label: "Live Demo", href: "https://twiggy-genie-peach.vercel.app" },
      { label: "API Health", href: "https://twiggy-genie-api-9fz9.onrender.com/healthz" },
      { label: "GitHub", href: "https://github.com/FarhanAkhtar4/twiggy-genie" },
    ],
    architecture: [
      "3-piece architecture: FastAPI + PostgreSQL 16 backend (seeded with 120 restaurants, 3,000 dishes, 40 sample intents), stateless /mcp server with Bearer JWT auth and 8 tools (search_restaurants, get_menu, add_to_cart, view_cart, preview_order, place_order, track_order, cancel_order), and Next.js frontend with SSE streaming and collapsible tool-call traces.",
      "Code-level guardrails: fail-closed SQL predicates for allergens and diet hierarchy (veg, jain, eggetarian, nonveg), closed-restaurant blocking, single-use confirmation_id with optimistic cart_version locking, double confirmation above ₹2,000, and prompt-injection sanitization.",
      "Test status: 91/91 backend pytest tests passing; clean frontend production build.",
    ],
  },
  {
    id: "agentos",
    tags: ["AI Agents", "Backend"],
    name: "AgentOS",
    badge: "Featured",
    summary: "Multi-agent SaaS platform featuring 5 workflow modules and 12 REST APIs.",
    stack: ["Python", "FastAPI", "LangGraph", "REST APIs"],
    architecture: [
      "Multi-agent SaaS platform with 5 workflow modules exposed through 12 REST APIs.",
      "Built with Python, FastAPI, and LangGraph for agent workflow orchestration.",
    ],
  },
  {
    id: "clipforge",
    tags: ["Architecture", "Backend", "Media"],
    name: "ClipForge AI",
    badge: "Live · v0.1",
    live: true,
    summary:
      "Multi-tenant SaaS transforming long-form videos into short-form 9:16 clips via a hybrid cloud-local processing architecture.",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Faster-Whisper", "Ollama", "OpenCV", "MediaPipe", "FFmpeg"],
    links: [{ label: "Live Demo", href: "https://clipforge-web-orcin.vercel.app/" }],
    architecture: [
      "Cloud control plane paired with an outbound-only local processing agent and graceful CPU fallback.",
      "Hosted on free-tier Render; first API request after idle may take ~30–60s to wake.",
    ],
  },
  {
    id: "pacecheck",
    tags: ["Architecture", "Product"],
    name: "PaceCheck",
    badge: "V1 Architecture",
    summary:
      "Pre-edit structural video linter for talking-head YouTube Shorts detecting silences (>300ms) and visual static (>3s), exporting timestamped flags as JSON or Premiere Pro XML.",
    stack: ["Next.js 14 (App Router)", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Celery", "AWS S3", "FFmpeg", "Librosa", "OpenCV"],
    architecture: [
      "Detects silences longer than 300ms and visual static longer than 3s in talking-head Shorts.",
      "Exports timestamped flags as JSON or Premiere Pro XML for the edit workflow.",
      "Status: V1 Architecture — design/architecture stage, not live in production.",
    ],
  },
];

export const experience = [
  {
    role: "AI/ML & Generative AI Intern",
    org: "Learner's Byte / ExpertPedia",
    period: "Feb 2026 – May 2026",
    points: ["Applied Generative AI and AI/ML engineering internship."],
  },
  {
    role: "Research Intern",
    org: "NIT Calicut",
    period: "Aug 2025 – Dec 2025",
    points: [
      "Focus: ML Systems, Deep Learning, Agentic AI, and RAG pipelines.",
      "Seismic time-series modeling achieving a 22% accuracy gain over XGBoost and KNN across 16,694 records.",
    ],
  },
];

export const skills: { category: string; items: string[] }[] = [
  { category: "AI / ML & Agents", items: ["PyTorch", "Deep Learning", "Agentic AI", "LangGraph", "RAG Pipelines", "MCP", "CUDA"] },
  { category: "Backend & APIs", items: ["Python", "FastAPI", "REST APIs", "PostgreSQL", "SQL", "MySQL", "Redis", "Node.js/Express"] },
  { category: "Frontend", items: ["Next.js", "TypeScript", "Tailwind CSS", "SSE Streaming"] },
  { category: "Infrastructure & Media", items: ["AWS", "Docker (workflow)", "FFmpeg", "OpenCV", "Pytest"] },
];
