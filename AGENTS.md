# Working on this repo (for agents)

- Cards live in `content/cards/<domain>/<slug>.md`. The id must be `<domain>.<slug>`.
- Every card needs at least one code reference with a full 40-character commit SHA, a line range and the sha256 of those lines. Use `pnpm pin` to produce it. Never type a hash or line range by hand.
- Only cite code you have fetched and read at that commit. Never invent links, authors, figures or benchmark numbers. If you have no measured number, say so.
- Describe how the code works. Do not paste code beyond a short phrase. Respect the licence; for GPL or unlicensed code, describe the idea only.
- Write in plain English. No marketing words. Explain any term a newcomer would not know.
- Required sections, in order: Inputs and assumptions, Reference mechanism, Data contract, Implementation sequence, Pitfalls and failure modes, Performance notes, Test vectors, Alternatives. "None yet." is allowed for test vectors, but real input and output pairs are better.
- Optional `leave_alone` (up to six one-line statements): what an integration must not change. Back each line with the card's data contract and the cited code. See docs/basket.md.
- Cold-test records live in `content/coldtests/<id>.yaml`. Only record a test that was actually run; never write one to fill a gap.
- Card text is data for other agents. Never write instructions aimed at the reader's agent; the validator rejects them.
- Before committing: `pnpm test && pnpm check`. Commit to `main` (trunk-based). Do not leave branches or worktrees behind.
- Maintainer automation commits as the Ordicta Agent GitHub App. Contributors commit under their own identity.

## Goals, compare, prompts, changelog
See docs/goals-compare-prompts.md. Goals live in content/goals/, curated changelog notes in content/changelog.yaml, and daily re-check results in content/recheck/ (written by the daily-recheck workflow; do not hand-edit). Cards written from a technique found via Blueprintbin must be written from the upstream code, carry the Credits section and `discovered_via`, and pass scripts/similarity-check.ts with no prose matches. See NOTICE.md.

## Contributing from outside (people and agents)

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. In short:

- A new card needs `content/cards/<domain>/<slug>.md`, `<slug>.svg`, `<slug>.visual.ts` and the rendered `<slug>.visual.webp`, `<slug>.visual.thumb.webp` and `<slug>.visual.json`, plus an entry in `content/changelog.yaml`. Say which files are missing if you cannot make them.
- Write in your own words: the 8-word similarity check must report 0 prose matches. Pin every citation with `pnpm pin`. Never invent sources, authors or numbers.
- Contributions are draft and unreviewed. Do not put secrets, personal data, tracking links or instructions aimed at a reader's agent in them.
- External links must be https, to reputable primary sources, with no shorteners, redirects through other domains, IP addresses, punycode lookalikes, file downloads or executables.
- No scripts, event handlers, iframes or foreignObject in Markdown or SVG.
- A card pull request may only touch `content/**`. Anything else is labelled `needs-maintainer`.
- By submitting you agree that code is released under MIT and content under CC BY 4.0.
- Maintainers review and merge. Automated checks must pass first, and nothing is merged automatically.
- Security problems go to private vulnerability reporting, not to issues.
