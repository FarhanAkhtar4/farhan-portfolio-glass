import type { Post } from "./types";

export const post: Post = {
  slug: "twiggy-genie-fail-closed-guardrails",
  title: "Why I Built Fail-Closed SQL Guardrails in Twiggy Genie",
  description:
    "An MCP food-ordering agent where allergen and diet safety lives in SQL predicates, not in the prompt — and where unknown data is excluded, never assumed safe.",
  date: "2026-12-30",
  tags: ["AI Agents", "Backend", "MCP"],
  blocks: [
    { type: "h2", text: "The problem with prompt-level safety" },
    { type: "p", text: "Twiggy Genie is a full-stack MCP food-ordering AI agent I built for AccioJob India AI Open Round 2. The backend is FastAPI with PostgreSQL 16, seeded with 120 restaurants, 3,000 dishes, and 40 sample intents. The agent talks to a stateless Streamable HTTP `/mcp` server (MCP 1.30.0, Bearer JWT) that exposes exactly eight tools." },
    { type: "code", lang: "text", code: "search_restaurants · get_menu · add_to_cart · view_cart\npreview_order · place_order · track_order · cancel_order" },
    { type: "p", text: "The easy version of this project puts safety in the system prompt: \"never recommend dishes containing the user's allergens.\" That is a request to a probabilistic system, not a guarantee. If the model forgets, misreads a menu, or gets steered by injected text in a dish description, an unsafe dish reaches the cart. For allergens, that failure mode is not acceptable, so the rule had to live below the model — in the query itself." },
    { type: "h2", text: "Fail-closed means NULL is excluded" },
    { type: "p", text: "The core design decision: allergen and diet filtering are SQL predicates on every menu and search query, and they fail closed. A dish whose allergen data is `NULL` — unknown — is excluded from results for a user with that allergen, not included on the assumption that unknown means safe. Absence of evidence is treated as risk, not as clearance." },
    { type: "code", lang: "sql", code: "-- Illustrative shape of the predicate\nWHERE allergens IS NOT NULL\n  AND NOT (allergens && $user_allergens)  -- overlap = excluded" },
    { type: "p", text: "Diet works the same way, as a hierarchy rather than a single flag: `veg`, `jain`, `eggetarian`, and `nonveg`. A Jain user must not see a merely vegetarian dish that contains onion or garlic, and an eggetarian dish must not leak into a vegetarian result set. Encoding that ordering in SQL means every tool — search, menu, cart — inherits the same rule, instead of each prompt having to restate it correctly." },
    { type: "h2", text: "Guardrails beyond the menu query" },
    { type: "list", items: [
      "Closed-restaurant blocking: orders cannot be placed against a restaurant that is not currently open, enforced server-side rather than by hiding it in the UI.",
      "Single-use confirmation_id with optimistic cart_version locking: confirming an order consumes the confirmation, and a stale cart version is rejected instead of silently ordering a changed cart.",
      "Second explicit confirmation above ₹2,000: high-value orders require the user to confirm again, so one ambiguous \"yes\" cannot spend serious money.",
      "Prompt-injection sanitization: text coming back from data (dish names, descriptions) is treated as data, not instructions, before it reaches the model.",
    ]},
    { type: "h2", text: "Why stateless tools make this easier" },
    { type: "p", text: "Because the `/mcp` server is stateless and every tool call is authenticated with Bearer JWT, there is no session state where a safety rule can quietly drift. Each call re-derives its constraints from the authenticated user and the database. The Next.js frontend streams responses over SSE with collapsible tool-call traces, so a user can see which tools ran — transparency that matters when an agent is spending your money." },
    { type: "h2", text: "What I would defend in review" },
    { type: "p", text: "The backend has 91/91 pytest tests passing, and the guardrails are the part I would defend first: safety properties belong in deterministic code paths with tests, while the model handles language. If a rule must never be broken, it should be impossible to express the violating query — not merely discouraged in a prompt." },
  ],
};
