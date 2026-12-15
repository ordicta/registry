---
id: ecs.sparse-set-storage
title: Sparse set component storage
summary: "Store each component type in its own sparse set: a sparse array maps entity ids to positions in a dense packed array."
domain: ecs
tags:
  - ecs
  - sparse-set
  - entt
status: draft
diagram:
  file: sparse-set-storage.svg
  alt: A sparse array indexed by entity id points into a dense array of entities, with a parallel array of component data. Removing entity 5 swaps the last element, entity 2, into its slot and updates sparse[2], so every operation is constant time.
demo:
  id: sparse-set
  animated: false
references:
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/entity/sparse_set.hpp
    lines:
      - 243
      - 261
    sha256: 78daea3df849545e33ccf2e5825a7097bb3bc0a76d7c6fac3b54c0208219d1dc
    licence: MIT
    note: Removal by swapping the last element into the hole.
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/entity/sparse_set.hpp
    lines:
      - 690
      - 698
    sha256: 9d45d69094b8796bbaf61be4085e7123c5c9a2cad0de12f955eee602ee54ecf7
    licence: MIT
    note: Membership test through the sparse page.
  - kind: doc
    title: ECS back and forth (Michele Caini)
    url: https://skypjack.github.io/2019-02-14-ecs-baf-part-1/
related:
  - ecs.archetype-storage
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Entity id handling and recycling elsewhere in the engine. The sparse set maps the existing ids."
  - "Code that holds references into component arrays. Removal swaps elements, so the existing access pattern stays index-free."
---

## Inputs and assumptions

Entity ids (index plus version), one pool per component type.

## Reference mechanism

sparse[entity.index] holds the position in dense, or a tombstone. dense holds entity ids in packed order, with component data in a parallel array. Insert appends; remove swaps the last element into the removed slot and updates its sparse entry. Iteration walks dense. Multi-component views iterate the smallest pool and check the others.

## Data contract

contains, emplace, remove, index are O(1). Sparse arrays are paged to save memory.

## Implementation sequence

1. Paged sparse array.
2. Dense arrays for entities and components.
3. Swap-and-pop removal.
4. Views over several pools.

## Pitfalls and failure modes

Swap-and-pop changes order during iteration; iterate backwards or defer removals.

## Performance notes

Adds and removes are very cheap; multi-component iteration is less cache-friendly than archetypes.

## Test vectors

dense [5, 9, 2], remove 5: dense becomes [2, 9], sparse[2] = 0.

## Alternatives

Archetype tables for iteration-heavy workloads.
