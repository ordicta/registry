---
id: ecs.archetype-storage
title: Archetype ECS storage
summary: Group entities by their exact set of components into tables with one column per component, so queries iterate dense arrays.
domain: ecs
tags:
  - ecs
  - archetypes
  - data-oriented
status: draft
diagram:
  file: archetype-storage.svg
  alt: "Two tables: one for entities with Position and Velocity, one for entities with only Position. Each component is a column and each entity a row. Adding Velocity to entity 7 moves its row from the Position table to the Position-Velocity table along a cached graph edge; the hole is filled by swap-remove."
references:
  - kind: code
    repo: SanderMertens/flecs
    commit: be8ba70f19d64d853e19295707645d062bf92082
    path: src/storage/table.c
    lines:
      - 1780
      - 1840
    sha256: 9599e67f2c5d83be62d32116fec00af53d32c0f025666e89a3f0392e4018e9bc
    licence: MIT
    note: Moves an entity's row between tables when its component set changes.
  - kind: code
    repo: bevyengine/bevy
    commit: 5d7fe4cdc66657427f8881769759808039f2cb3a
    path: crates/bevy_ecs/src/archetype.rs
    lines:
      - 210
      - 240
    sha256: 9aba34b30116a0990b3ea4f65a5e7d7ef5255c9ddc6970da57f3bf25b097861b
    licence: MIT OR Apache-2.0
    note: Bevy archetype graph edges caching add and remove transitions.
  - kind: doc
    title: "Building an ECS: Archetypes and vectorization (Sander Mertens)"
    url: https://ajmmertens.medium.com/building-an-ecs-2-archetypes-and-vectorization-fe21690805f9
related:
  - ecs.sparse-set-storage
  - tooling.job-system
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Component types and their meaning. Storage changes how they are laid out, not what systems read."
  - "Entity ids already held by other systems. They must keep resolving after an entity moves between tables."
---

## Inputs and assumptions

Component types and entities.

## Reference mechanism

Each unique component set is an archetype (table). Each component is a column; each entity is a row. Adding or removing a component moves the entity's row to another table, copying shared columns. Tables are connected by cached edges (add X, remove X) so moves are fast. Queries match tables, not entities, and iterate their columns.

## Data contract

Entity record: table and row. Table: type (sorted component ids), columns, entity list.

## Implementation sequence

1. Hash component sets to tables.
2. Implement row move with swap-remove.
3. Cache graph edges.
4. Cache query to table matches.

## Pitfalls and failure modes

Frequent add and remove of tag components churns tables. Swap-remove changes another entity's row; update its record.

## Performance notes

Iteration is cache-friendly; structural changes cost a row copy.

## Test vectors

None yet.

## Alternatives

Sparse sets when components change often.
