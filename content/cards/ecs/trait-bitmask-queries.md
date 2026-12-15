---
id: ecs.trait-bitmask-queries
title: "Matching entities to queries with trait bitmasks"
summary: "Find entities that have a set of traits: give each trait a bit within a generation, combine a query's required trait bits into bitmasks per generation, test entity masks against them, and keep each query's matches updated as traits change."
domain: ecs
tags:
  - ecs
  - queries
  - bitmask
  - traits
  - koota
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: trait-bitmask-queries.svg
  alt: "Outline of Matching entities to queries with trait bitmasks. Left: the 5 steps of the implementation sequence in order, from \"Register traits with bit flags and generations\" to \"Update query result lists as entities change\". Right: the implementation it describes: koota queries (pmndrs/koota). Bottom: the main cost note."
references:
  - kind: code
    repo: pmndrs/koota
    commit: cb1d015e3bbd25c935d921323f25942f71cfebd6
    path: "packages/core/src/query/query.ts"
    lines: [163, 181]
    sha256: c3fda8298e899347a9df35d5c5c409d93f94240d7876e583e1808d60d7aa09cd
    licence: ISC
    note: "Registering a query's traits and building bitmasks grouped by generation."
implementations:
  - id: koota-queries
    variant: "koota queries"
    repo: pmndrs/koota
    commit: cb1d015e3bbd25c935d921323f25942f71cfebd6
    tech: "TypeScript"
    licence: ISC
    summary: "A query system that registers traits, builds bitmasks per generation, and maintains query results as entities change."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pmndrs/koota
        commit: cb1d015e3bbd25c935d921323f25942f71cfebd6
        path: "packages/core/src/query/query.ts"
        lines: [163, 181]
        sha256: c3fda8298e899347a9df35d5c5c409d93f94240d7876e583e1808d60d7aa09cd
        licence: ISC
        note: "Registering a query's traits and building bitmasks grouped by generation."
related:
  - ecs.archetype-storage
  - ecs.sparse-set-storage
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

Each trait is registered with a bit flag and a generation id, so many traits fit into a few integer masks, one per generation.

When a query is created, its traits are registered and each trait's bit is combined into the query's bitmask for that trait's generation. Required, forbidden and alternative traits are tracked separately, and traits watched for changes are recorded for change detection.

Each entity keeps its own masks. An entity matches when its masks contain all required bits, none of the forbidden bits, and at least one alternative when alternatives are used. With the hybrid bitmask strategy, each query keeps its list of matching entities and updates it when traits are added to or removed from entities, rather than scanning all entities each time.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Register traits with bit flags and generations.
2. Build the query's bitmasks per generation.
3. Keep masks on each entity.
4. Test masks for required, forbidden and alternative traits.
5. Update query result lists as entities change.

## Pitfalls and failure modes

Masks must be updated whenever traits change. Generations must be handled when there are many traits. Change tracking adds bookkeeping.

## Performance notes

Bit tests are cheap, and maintained result lists avoid full scans.

## Test vectors

An entity with all required traits matches. Adding a forbidden trait removes it from the query.

## Alternatives

Archetype tables. Sparse sets per trait.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: pmndrs/koota (ISC), read at the pinned commit above. This card is the registry's own description of that code.
