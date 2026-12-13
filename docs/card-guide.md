# Card guide

A card explains one subsystem well enough that an agent can build its own version after reading the cited code.

Front matter fields: `id`, `title`, `summary` (one sentence), `domain`, `tags`, `status` (draft, reviewed, verified-by-use), `references`, `related`, `provenance`, `updated`. The JSON Schema is in `schemas/card.v1.json`.

References:

- `kind: code` needs `repo`, `commit` (full SHA), `path`, `lines` [start, end], `sha256` of those lines joined with newlines, `licence` and a one-line `note`.
- `kind: doc` needs `title` and `url` for papers, talks and docs. `pnpm check --links` fetches them.

Review states: agents may only write `draft`. A human sets `reviewed`. `verified-by-use` needs at least one "worked" outcome report from a real build.

Seed provenance: `orvydra-research-2026-12-13` cards come from sources in Ordicta's engine research register; `open-source-survey-2026-12-13` cards come from a survey of well-known open-source engines and libraries. All 45 seed cards, and the 5 cards added on 13 Dec 2026 (seed `open-source-survey-2026-12-13`, sources in `content/sources/card-additions-2026-12-13.yaml`), are `draft` and `unreviewed`.
