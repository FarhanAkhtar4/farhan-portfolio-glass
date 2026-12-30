import type { Post } from "./types";

export const post: Post = {
  slug: "clipforge-hybrid-cloud-local",
  title: "Hybrid Cloud-Local Video Processing on 4 GB VRAM (ClipForge AI)",
  description:
    "A cloud control plane for accounts and jobs, paired with an outbound-only local processing agent — designed around an RTX 2050 with 4 GB of VRAM.",
  date: "2026-12-30",
  tags: ["Architecture", "Backend", "Media"],
  blocks: [
    { type: "h2", text: "Split the control plane from the heavy lifting" },
    { type: "p", text: "ClipForge AI transforms long-form videos into short-form 9:16 clips. The architecture is deliberately hybrid: a cloud control plane built with Next.js, TypeScript, FastAPI, PostgreSQL, and Redis handles accounts, projects, and job state, while the expensive media work runs in a local processing agent using Faster-Whisper, Ollama, OpenCV, MediaPipe, and FFmpeg for 9:16 rendering." },
    { type: "p", text: "The local agent is outbound-only: it reaches out to the control plane for work rather than accepting inbound connections. That keeps the machine doing transcription and rendering off the public internet, and it means the cloud side stays a small, cheap, always-on coordinator instead of a GPU bill." },
    { type: "h2", text: "Designing for the hardware I actually have" },
    { type: "p", text: "The honest constraint: my machine has an RTX 2050 with 4 GB of VRAM and 16 GB of RAM. A pipeline that loads a transcription model, a language model, and vision models simultaneously will simply run out of memory. So the design assumes scarcity:" },
    { type: "list", items: [
      "Sequential model loading: one heavy model resident at a time, released before the next stage starts.",
      "Graceful CPU fallback: when GPU memory is not available, stages fall back to CPU instead of failing the job — slower, but the clip still renders.",
      "Stage isolation: transcription, analysis, and FFmpeg rendering are separate steps, so a failure in one does not discard completed work in the others.",
    ]},
    { type: "code", lang: "text", code: "Cloud:  Next.js · TypeScript · FastAPI · PostgreSQL · Redis\nLocal:  Faster-Whisper · Ollama · OpenCV · MediaPipe · FFmpeg (9:16)" },
    { type: "h2", text: "Honest v0.1 status" },
    { type: "p", text: "ClipForge is live as v0.1 — a working product, not a finished platform. It is hosted on free-tier Render, so the first API request after idle may take ~30–60s to wake. I would rather state that plainly in the architecture notes than pretend the cold start does not exist; it is the known cost of the current hosting tier, and the hybrid split is what keeps that tier viable at all." },
    { type: "h2", text: "The trade-off I chose" },
    { type: "p", text: "A fully cloud pipeline would be simpler to operate and expensive to run; a fully local app would be free and hard to share. The hybrid split puts each concern where it is cheapest: identity and coordination in the cloud, watts and VRAM at home. The price is operational complexity at the seam — job claiming, retries, and result upload — which is exactly where the engineering effort went." },
  ],
};
