# Milestones

| # | State | Notes |
|---|---|---|
| M0 Spec and schema | Done | Zod schema, JSON Schema files, typed errors naming the field. |
| M1 Content and checker | Done | 100 cards, 276 pinned citations, CI runs the checker; tests prove a broken card fails. |
| M2 API, D1, R2, search | Done locally | FTS5 search with explicit tie-break, deterministic rebuild test, OpenAPI 3.1. |
| M3 MCP, CLI, llms.txt | Done locally | MCP tested with the official SDK client; CLI help-json and exit codes tested. |
| M4 Tokens, votes, reports, proposals | Mostly | Scoped hashed tokens, typed 403, vote replacement, human and agent votes kept apart, trial tokens cannot vote, Durable Object rate limits. Proposals are validated and queued; automatic PR opening is not built. GitHub sign-in for humans is not built (tokens are minted by an admin endpoint). |
| M5 Packs and gallery | Mostly | 4 packs, AGENTS.md and SKILL.md export, mobile-first gallery from the public API. No formal accessibility audit yet beyond touch-target, overflow and contrast-minded checks. |
| M6 Freshness and researcher | Partly | Freshness check against upstream heads with a fixture test; `pin` helper. No nightly cron or model-driven researcher yet. |
| M7 Soft launch | Partly | 100 cards, 70-task retrieval eval. Implementation evals ("build X from cards only") and a security review are still to do. Going public is the owner's call. |
