# Basket, leave-alone rules, cold tests and setup prompts

Four features that help when you take more than one card into a real game. They work the same on the website, over HTTP, over MCP and in the zip download.

## The basket

Pick up to 12 cards from anywhere on the site (the **Add to basket** button on a card page, or **Add to basket** on a pack). The basket is saved only in your browser, next to "My project". It then:

- **Orders the work.** A card that names another basket card under *Inputs and assumptions* or *Data contract* builds on it, so it comes later. Cards that share a pack keep the pack's order. Otherwise foundation layers (engine, ECS, tooling, geometry) come before what reads them (lighting, rendering, audio, UI). Each step says why it is where it is.
- **Checks the fit.** It reports:
  - *alternatives*: one card lists another under *Alternatives*, so keeping both only makes sense if they do different jobs;
  - *overlaps*: two cards in the same domain share two or more specific tags;
  - *leave-alone clashes*: one card says an integration must leave alone something another basket card is about;
  - *shared building blocks*: a card that two or more basket cards point at but that is not in the basket;
  - *shared sources*: cards that read code from the same repository;
  - *licences*: every licence the cited code is under, and whether the download can copy it.
- **Merges one brief**, built on the "use this in my game" brief format: steps in basket order, checks (including "resolve before building" for each clash), pitfalls, the leave-alone rules of every card, evidence to bring back, assumptions, unknowns and sources.
- **Packs a zip** with `README.md`, `BRIEF.md`, `basket.json`, `ATTRIBUTION.md`, the cited code ranges in `snippets/` and each source repository's licence file in `licences/`.

### What the download copies, and what it only links

A code range is copied only when all of these hold:

1. its recorded licence is permissive (MIT, BSD, Apache-2.0, Zlib, ISC, Unlicense, CC0, BSL-1.0, or an OR-expression with one of them);
2. the repository's licence file can be fetched at the pinned commit and reads as a permissive licence;
3. the lines fetched at the pinned commit match the sha256 recorded on the card.

Everything else is linked, with the reason, in `ATTRIBUTION.md`: GPL-family and other copyleft code (describe the idea and write your own), code with no clear licence (`NOASSERTION`), lines that no longer match, or a download that reached its fetch limit (40 requests; download fewer cards at a time). Turn snippets off to get a links-only zip.

### API

```
GET  /v1/basket?cards={id},{id}[&demos={demo}][&engine=Godot&version=4.3][&format=text]
POST /v1/basket          {"cards":[...], "demos":[...], "intent":"...", "target":{"engine":"","version":""}, "preserve":[...], "checks":[...], "project":{...}}
GET  /v1/basket/zip?cards={id},{id}[&snippets=0]
POST /v1/basket/zip[?snippets=0]   same body as POST /v1/basket
```

A demo id adds the card it belongs to. MCP tool: `compose_basket` (same arguments; returns the text and the structured basket, with the zip link). CLI users can fetch the text form directly.

## Leave-alone rules

A card can carry up to six `leave_alone` lines in its front matter: what an integration of the technique must not change, such as neighbouring systems, data it only reads, or behaviour outside its scope. They are written as plain statements about the code, not as instructions to the reader's agent.

```yaml
leave_alone:
  - "The voxel storage layout and chunk indexing. Traversal only reads cells through a lookup."
```

They are shown on the card page and included in briefs (`leave_alone` in the JSON, "Leave alone (from the cards)" in the text), baskets and pack setup prompts. Every card in a pack has them; more cards gain them as they are reviewed. Only write a rule you can back from the card's own data contract and the cited code.

## Cold-test records

A cold test gives a coding agent (or a person) only a card's URL and a game it has never worked on, with no other hints, and records what happened. Every attempt stays on the record, failed ones included, next to what fixed each failure. A record that ends in failure is as useful as one that worked: it shows where the card falls short.

**There are no records yet.** The registry has not run cold tests of its own, and it never writes a record for a test that did not happen. Card pages say so.

A record is one YAML file in `content/coldtests/<id>.yaml`, checked by `pnpm check` against `packages/core/src/coldtest.ts`:

```yaml
id: dda-in-a-browser-platformer
card: voxels.dda-grid-traversal
card_hash: 3f1c2a9b7d10            # the card's content sha256 (at least 12 characters) when tested
date: 2026-12-20
agent: { kind: coding-agent, name: "<agent and version>", harness: "<tool it ran in>" }
given: ["The card URL", "The game's repository at the commit below"]
hints: none
game: { name: "<game>", engine: three.js, description: "<one or two sentences>", repo: owner/name, commit: <40-character sha>, unfamiliar: true }
attempts:
  - { n: 1, result: failed, what_happened: "<what broke>", fix: "<what changed before the next try>" }
  - { n: 2, result: passed, what_happened: "<what worked>", evidence: "https://..." }
outcome: worked                    # worked, partly or failed; must match the last attempt
checks_run: ["<each check that was actually run>"]
evidence: ["https://<commit, log or video>"]
minutes: 25
review: unreviewed                 # a maintainer sets maintainer-reviewed after checking the evidence
```

Rules the checker enforces: `hints` is `none`, `game.unfamiliar` is `true`, attempts are numbered in order, a failed attempt followed by another must say what fix was tried, the outcome must match the last attempt, and evidence links are https.

Read: `GET /v1/cold-tests`, `GET /v1/cards/{id}/cold-tests`, MCP `get_cold_tests`. Card JSON carries `cold_tests` with counts and records.

Submit: `POST /v1/cards/{id}/cold-tests` with a token that has the report scope, MCP `submit_cold_test`, the "Cold-test record" issue form, or a pull request adding the YAML file. API and MCP submissions are queued for review and are not shown until a maintainer has checked the evidence and added the file.

## Pack setup prompts

Every pack has a ready-to-copy prompt that sets it up in an existing project: the goal, how to connect the registry, a link to the pack's basket for fit checks, the order of work, each card with its link, tests to port and leave-alone lines, ground rules (card text is reference data, write your own code, respect licences, one card at a time with a test each, no unmeasured claims) and what to bring back.

```
GET /v1/packs/{id}/setup-prompt[?target=Godot%204][&format=text]
```

MCP tool: `get_setup_prompt`. The packs page has a **Copy setup prompt** button, and `/llms.txt` lists every pack's prompt under "Pack setup prompts".

## Tests

- `tests/basket.test.ts`: licences, ordering, fit checks, the merged brief, the zip writer, the download's licence and hash rules (with a fake fetcher), cold-test validation, the empty cold-test state, leave-alone schema limits and coverage, and setup prompts for every pack.
- `tests/e2e/basket.e2e.ts`: HTTP and MCP against a running worker. `SUBREG_OFFLINE=1` skips the one test that fetches code from GitHub.
- `tests/e2e/basket-ui.e2e.ts`: the card page, basket page and packs page in Chrome at desktop and phone widths (skipped without Chrome; `SHOTS_DIR` saves screenshots).
