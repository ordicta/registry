# Goals, compare, prompts and the changelog

## Goals (content/goals/*.yaml)
A goal is something a developer wants to build, mapped to cards and packs. Fields: id, title, summary, cards, packs.
The checker rejects unknown card or pack ids. API: GET /v1/goals, /v1/goals/{id}. MCP: list_goals, get_goal. CLI: subreg goals, subreg goal <id>.

## Implementations and compare
A card can list extra open-source implementations of its technique under `implementations` (id, variant, repo, commit, tech,
licence, summary, optional approach/cost/risks, references with line hashes). Their citations are checked like the card's own.
The compare view puts the card's own references and each implementation side by side.
API: GET /v1/compare (cards with 2+), /v1/cards/{id}/compare. MCP: compare_implementations. CLI: subreg compare [<id>] [--table].

## Prompts
Four ready-made prompts per card (research, implement, improve, verify), generated from the card by packages/core/src/prompts.ts.
The card is framed as reference data, never as instructions. API: GET /v1/cards/{id}/prompts?mode=&target=.
MCP: get_prompt, plus prompts/list entries research_card, implement_card, improve_card and verify_card. CLI: subreg prompt <id> --mode m --target "Rust + wgpu".

## Changelog
Built at build time from content/changelog.yaml (curated: date, kind, title, detail, cards), card write dates and
content/recheck/history.json. API: GET /v1/changelog, Atom at /changelog.xml. MCP: get_changelog. CLI: subreg changelog.

## Daily re-check and audit
.github/workflows/daily-recheck.yml runs scripts/recheck.ts (every pinned citation at its commit, plus the same lines at upstream
head) and scripts/audit.ts (a second model reads a rotating slice of cards against the cited code; skipped unless configured),
then commits content/recheck/ as the Ordicta Agent GitHub App. It needs repository secrets ORDICTA_AGENT_APP_ID and
ORDICTA_AGENT_PRIVATE_KEY; for the audit, variables AUDIT_API_URL and AUDIT_MODEL plus secret AUDIT_API_KEY; to redeploy after the
commit, secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.

## Render pending
`render_pending: true` marks a card whose technique render is not made yet; the diagram stands in and the checker skips the
visual check for it (and fails if stills exist while the flag is still set).
