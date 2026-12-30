import type { Post } from "./types";
import { post as twiggy } from "./twiggy-genie-fail-closed-guardrails";
import { post as clipforge } from "./clipforge-hybrid-cloud-local";
import { post as pacecheck } from "./pacecheck-pre-edit-linter";

export type { Post, Block } from "./types";
export { headingId, readingMinutes } from "./types";

/** Add a post: create one file in content/posts/ and register it here. */
export const posts: Post[] = [twiggy, clipforge, pacecheck];
export const allTags = ["All", "AI Agents", "Backend", "MCP", "Architecture", "Media", "Product"];
