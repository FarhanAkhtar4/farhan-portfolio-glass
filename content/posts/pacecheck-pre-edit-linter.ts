import type { Post } from "./types";

export const post: Post = {
  slug: "pacecheck-pre-edit-linter",
  title: "Why PaceCheck Is a Video Linter, Not an Editor",
  description:
    "PaceCheck is deliberately not a video editor. It is a structural linter for talking-head Shorts that flags pacing problems before the edit begins.",
  date: "2026-12-30",
  tags: ["Architecture", "Product"],
  blocks: [
    { type: "h2", text: "Lint first, edit second" },
    { type: "p", text: "PaceCheck is built for talking-head YouTube Shorts, and its most important product decision is what it refuses to be: it is a pre-edit structural linter, not a video editor. Editors are where creators fix problems; nobody tells them where the problems are. PaceCheck's job is to scan a raw take and return timestamped flags, so the edit starts from a list instead of a blank timeline and a full rewatch." },
    { type: "h2", text: "What V1 detects" },
    { type: "list", items: [
      "Silences longer than 300ms — dead air that kills retention in a Short.",
      "Visual static longer than 3s without a scene change — a frozen frame while the audio keeps talking.",
      "A Whisper transcript aligned to the take, so flags can be read against what was actually said.",
    ]},
    { type: "p", text: "Both thresholds are structural, not creative. A 300ms silence is not automatically wrong, and a static shot can be intentional — the linter flags, the human decides. That is the same contract as a code linter: deterministic checks, human judgment." },
    { type: "h2", text: "Output that fits the existing workflow" },
    { type: "p", text: "Flags export as JSON for programmatic use or as Premiere Pro XML for editors who live in a timeline. Meeting the workflow where it already is matters more than building another timeline UI." },
    { type: "code", lang: "json", code: "{\n  \"type\": \"silence\",\n  \"threshold_ms\": 300,\n  \"export\": [\"json\", \"premiere-xml\"]\n}" },
    { type: "h2", text: "Planned stack" },
    { type: "p", text: "The V1 architecture uses Next.js 14 (App Router) and TypeScript on the frontend, FastAPI with PostgreSQL and Redis behind it, Celery for the analysis jobs, AWS S3 for media storage, and FFmpeg, Librosa, and OpenCV for the audio and visual analysis. Analysis is queued work, not request-response work — a take is uploaded, jobs run, and flags come back." },
    { type: "h2", text: "Status, honestly" },
    { type: "p", text: "PaceCheck is at V1 Architecture stage: the design is specified, the thresholds and exports are decided, and it is not live in production. Writing the architecture down first — especially the decision to lint rather than edit — is what keeps the build from drifting into a worse copy of an editor that already exists." },
  ],
};
