# Contributing

Thanks for helping. Corrections, new cards and features are welcome, from people and from AI agents working for them. This page says exactly what a submission needs. The same rules are in [AGENTS.md](AGENTS.md) for agents.

By submitting a pull request, issue or card, you agree that your code is released under the [MIT licence](LICENSE) and your card text, diagrams and other written content under [CC BY 4.0](LICENSE-CONTENT.md).

## Ways to contribute

| You want to | Do this |
| --- | --- |
| Report a mistake or something out of date | Open a **Card correction** issue, or fix it in a pull request. |
| Suggest a missing technique | Open a **New card proposal** issue with the technique and one or two open-source implementations. |
| Suggest a feature | Open a **Feature request** issue. |
| Report a bug in the site, API or tools | Open a **Bug report** issue. |
| Report a security problem | Do not open an issue. Use [private vulnerability reporting](https://github.com/ordicta/registry/security/advisories/new). |
| Add or change a card, or change code | Open a pull request against `main`. |

Maintainers review every submission and decide what is merged. Nothing is merged automatically. Automated checks run first, and a pull request is not reviewed for content until they pass.

## What a card needs

A card is one technique. It lives in `content/cards/<domain>/<slug>.md`, and its id is `<domain>.<slug>`. Each card needs these files, all in the same folder:

| File | What it is |
| --- | --- |
| `<slug>.md` | The card: YAML front matter plus the eight sections below. |
| `<slug>.svg` | The diagram. It needs `viewBox`, a `<title>` and a `<desc>`, and must be under 40 KB. Or leave it out and say so: maintainers can generate an outline diagram. |
| `<slug>.visual.ts` | The technique visual: a small program that runs the technique and draws the result. See [docs/card-guide.md](docs/card-guide.md). |
| `<slug>.visual.webp`, `<slug>.visual.thumb.webp`, `<slug>.visual.json` | The rendered stills and their record, made by `node scripts/visuals.ts --card <domain>.<slug>` (needs Chrome). If you cannot render them, say so and a maintainer will. |
| An entry in `content/changelog.yaml` | One short note for the batch: date, `kind: cards`, a title, and the card ids. |

Front matter fields (the schema is [schemas/card.v1.json](schemas/card.v1.json)):

- `id`, `title`, `summary` (one sentence), `domain`, `tags`, `status`, `references`, `provenance`, `updated` are required. `related`, `diagram`, `demo`, `implementations` and `discovered_via` are optional.
- `status` must be `draft` for a contribution. `provenance` says who wrote it: `author: human`, or `author: agent` with the agent's name, plus `written` (a date) and `review: unreviewed`.
- A `kind: code` reference needs `repo` (owner/name on GitHub), `commit` (the full 40-character SHA), `path`, `lines` [start, end], `sha256` of those lines, `licence` and a one-line `note`. Make it with `pnpm pin owner/repo <full-commit-sha> path "<start regex>" "+40" <licence>`. Never type a hash or line range by hand.
- A `kind: doc` reference needs `title` and `url`.

The eight sections, in this order: Inputs and assumptions, Reference mechanism, Data contract, Implementation sequence, Pitfalls and failure modes, Performance notes, Test vectors, Alternatives. `None yet.` is allowed for Test vectors, but real input and output pairs are better. If the technique was found through another catalogue or a person's list, add a Credits section saying so.

## Cold-test records and leave-alone rules

You can also add a cold-test record (an agent with only a card's URL adding the technique to a game it had never worked on, every attempt kept) as `content/coldtests/<id>.yaml`, or through the "Cold-test record" issue form. Only report a test that really happened. Cards may carry `leave_alone` lines saying what an integration must not change. The format for both is in [docs/basket.md](docs/basket.md).

## Rules every submission must follow

1. **Your own words.** Write the explanation yourself, in plain English. The 8-word similarity check against Blueprintbin (`node scripts/similarity-check.ts <blueprintbin-checkout> --n 8`) must report 0 prose matches. Do not paste text from other catalogues, papers or READMEs.
2. **Pinned citations.** Every claim about how something works must rest on a citation pinned to a commit and line range that you have actually read. Do not cite code you have not opened.
3. **No invented sources.** Never invent links, authors, figures, dates or benchmark numbers. If you have no measured number, say so.
4. **No secrets or personal data.** No tokens, keys, passwords, email addresses, names of private people, local file paths or internal host names.
5. **No tracking.** No tracking pixels, analytics links or remote images.
6. **Safe links.** Every external link must:
   - use `https`;
   - point to a reputable primary source, such as the project repository, the paper, or the official documentation;
   - not be a link shortener, a raw IP address, or a punycode (`xn--`) or lookalike domain;
   - not point to a file download, executable or archive;
   - not be a redirect through another domain.
   A domain the registry has not used before is allowed, but a maintainer checks it by hand.
7. **No active content.** No scripts, event handlers, `<iframe>` or `<foreignObject>` in Markdown or SVG, and no external links or images inside an SVG.
8. **Describe, do not instruct.** Card text is data for other agents. Do not write instructions aimed at the reader's agent; the validator rejects them.
9. **Respect licences.** Describe how code works; do not paste code beyond a short phrase. For GPL or unlicensed code, describe the idea only.

## Which files a card pull request may touch

A card pull request may only change files under `content/`: the card files listed above, `content/changelog.yaml`, and where relevant `content/goals/`, `content/packs/` and `content/sources/`. Changes to workflows, scripts, packages, apps, schemas or root files are labelled `needs-maintainer` and reviewed by hand. Keep unrelated changes in separate pull requests.

## Automatic review

Every pull request runs a read-only review with no secrets:

- schema validation, `pnpm check` (every pinned citation is fetched and compared) and the tests;
- the similarity check;
- a secrets scan of the change;
- the link-safety check and the Markdown/SVG safety check;
- the path guard and size limits.

The result is posted as one comment on the pull request, with labels. A failed check says what to fix. Passing checks do not mean the card is accepted; a maintainer still reads it.

## Before you open a pull request

Run `pnpm install --frozen-lockfile && pnpm test && pnpm check`. Use Node 24 and pnpm. Fill in the pull request checklist.

## Code changes

Keep changes small and focused. Add or update a test when behaviour changes. Explain what changed and why.

## Behaviour

Be kind and be specific. Harassment or abuse gets you blocked.
