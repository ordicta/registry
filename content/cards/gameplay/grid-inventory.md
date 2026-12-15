---
id: gameplay.grid-inventory
title: Grid inventory with item footprints and stacks
summary: "Store items as rectangles on a grid: an occupancy map answers whether a rectangle is free, new items take the first free spot in scan order, and items with matching properties merge into stacks up to a maximum size."
domain: gameplay
tags:
  - inventory
  - grid
  - occupancy
  - stacking
  - rpg
  - discovered-via-blueprintbin
status: draft
diagram:
  file: grid-inventory.svg
  alt: 'Outline of Grid inventory with item footprints and stacks. Left: the 6 steps of the implementation sequence in order, from "Allocate an occupancy array of width times height, initially empty" to "Rebuild the occupancy map from the item list when loading a save rather than storing it". Right: the implementation it describes: GLoot grid constraint (peter-kish/gloot). Bottom: the main cost note.'
references:
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 13
      - 49
    sha256: e887dd3c497248ceb007e23e0b6604674019ec533edd7df5b1104e3ba2fa2bbb
    licence: MIT
    note: DEFAULT_SIZE in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 63
      - 94
    sha256: 0f825febca6a4f8351b08aeadfbec93ab995fe81c045aaf531ca607c7f0dfe7e
    licence: MIT
    note: _refresh_occupancy_map in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 138
      - 197
    sha256: 08b7a26185a64aafdb139d3f6fd2631c80b1d15f06d4a9aae98dba902f0efd0d
    licence: MIT
    note: get_item_size in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 317
      - 339
    sha256: 2daab500042e01c4d12940f32c1031f5e68c802bb042d94a6b855e7e5f7d4c2e
    licence: MIT
    note: move_item_to_free_spot in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 371
      - 413
    sha256: 3655257036e15054c9b0f8e376faaa70ddb0e79c293cf925b3a1525fedb922f7
    licence: MIT
    note: find_free_place in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/grid_constraint.gd
    lines:
      - 479
      - 500
    sha256: 9285346120f579afcf9a40af816b857b3f3a7c1bdde063878a8c40b31537d3f1
    licence: MIT
    note: find_free_space in grid_constraint.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/occupancy_map.gd
    lines:
      - 5
      - 41
    sha256: 8f2d120fe6bfcdfd2ca3d85f061559d3b1a15dad3efc084886dd49003b6d108d
    licence: MIT
    note: get_first in occupancy_map.gd
  - kind: code
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    path: addons/gloot/core/constraints/occupancy_map.gd
    lines:
      - 64
      - 82
    sha256: 73a6f4456898307deec2f0bc7edbf0ab8acee3e2130ad4fcf773db43701823f4
    licence: MIT
    note: remove in occupancy_map.gd
implementations:
  - id: peter-kish-gloot
    variant: GLoot grid constraint
    repo: peter-kish/gloot
    commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
    tech: GDScript
    licence: MIT
    summary: GLoot, a Godot inventory plugin, keeps an occupancy map for grid inventories, checks rectangles for collisions, scans for the first free place for an item's size (optionally rotated), and merges or splits stacks of items that share a prototype and overridden properties.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 13
          - 49
        sha256: e887dd3c497248ceb007e23e0b6604674019ec533edd7df5b1104e3ba2fa2bbb
        licence: MIT
        note: DEFAULT_SIZE in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 63
          - 94
        sha256: 0f825febca6a4f8351b08aeadfbec93ab995fe81c045aaf531ca607c7f0dfe7e
        licence: MIT
        note: _refresh_occupancy_map in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 138
          - 197
        sha256: 08b7a26185a64aafdb139d3f6fd2631c80b1d15f06d4a9aae98dba902f0efd0d
        licence: MIT
        note: get_item_size in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 317
          - 339
        sha256: 2daab500042e01c4d12940f32c1031f5e68c802bb042d94a6b855e7e5f7d4c2e
        licence: MIT
        note: move_item_to_free_spot in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 371
          - 413
        sha256: 3655257036e15054c9b0f8e376faaa70ddb0e79c293cf925b3a1525fedb922f7
        licence: MIT
        note: find_free_place in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/grid_constraint.gd
        lines:
          - 479
          - 500
        sha256: 9285346120f579afcf9a40af816b857b3f3a7c1bdde063878a8c40b31537d3f1
        licence: MIT
        note: find_free_space in grid_constraint.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/occupancy_map.gd
        lines:
          - 5
          - 41
        sha256: 8f2d120fe6bfcdfd2ca3d85f061559d3b1a15dad3efc084886dd49003b6d108d
        licence: MIT
        note: get_first in occupancy_map.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/occupancy_map.gd
        lines:
          - 64
          - 82
        sha256: 73a6f4456898307deec2f0bc7edbf0ab8acee3e2130ad4fcf773db43701823f4
        licence: MIT
        note: remove in occupancy_map.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/constraints/constraint_manager.gd
        lines:
          - 67
          - 85
        sha256: c8f81b4c1763edc56c4cdf27fbd7e151e5d887e69f96b3082f1029194694343d
        licence: MIT
        note: has_space_for in constraint_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/stack_manager.gd
        lines:
          - 3
          - 32
        sha256: 54d2b1a83d0308eefa75ff3d86cc3437f602885d84097a102e5c32104e62ac5f
        licence: MIT
        note: DEFAULT_STACK_SIZE in stack_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/stack_manager.gd
        lines:
          - 53
          - 107
        sha256: 8da4962908ec5dc24763014afcd6b27740c0b783c21897ebc49d33302ab424a7
        licence: MIT
        note: stacks_compatible in stack_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/stack_manager.gd
        lines:
          - 110
          - 169
        sha256: 28c10d107104f7f3614f6298f32323c306cdc61475e3028e9be5b8fb152b072c
        licence: MIT
        note: get_free_stack_space in stack_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/stack_manager.gd
        lines:
          - 172
          - 184
        sha256: b497a41a0de545aa7536e58341068124764c024ef3d58110e70d3c166ebf9936
        licence: MIT
        note: inv_split_stack in stack_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/stack_manager.gd
        lines:
          - 208
          - 238
        sha256: 961789a7c849885f713def052d1fcf681b9b69d800853a1fa512eaf64e1788ed
        licence: MIT
        note: _inv_merge_stack_split_source in stack_manager.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/prototree/proto_tree.gd
        lines:
          - 37
          - 52
        sha256: 83bf6823450d04599e06766fa0d35fe33613ee21b87cf30b7589b45bacd8945b
        licence: MIT
        note: get_prototype_property in proto_tree.gd
      - kind: code
        repo: peter-kish/gloot
        commit: 6b09b87ac07a8536779ef1ab0fafc7e99830f948
        path: addons/gloot/core/prototree/proto_tree.gd
        lines:
          - 65
          - 114
        sha256: 34566167335e57e9ab0578a2f83edf0046b6753b2d5da6daecd67bf94f6d2a10
        licence: MIT
        note: base_pending in proto_tree.gd
related:
  - tooling.rectangle-packing
  - physics.spatial-hash-grid
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Item definitions and their stats. The inventory stores references and sizes, not item behaviour."
  - "The rest of the UI layout. The grid owns only its own panel."
---

## Inputs and assumptions

An inventory size in cells. Item prototypes with a footprint size (width by height), an optional maximum stack size and other properties. Item instances that may override prototype properties.

## Reference mechanism

GLoot keeps an occupancy map: one entry per cell naming the item that covers it. A rectangle is free if it starts inside the grid, has a positive size, ends inside the grid and the occupancy map finds no item under it, optionally ignoring one item (the one being moved). To place a new item, find_free_place scans positions row by row and returns the first position whose rectangle is free; if rotation is allowed it can also try the item turned 90 degrees. Moving an item clears its cells, checks the target rectangle and writes the cells again. Stacking is separate from placement: two items can merge only if they come from the same prototype and every property either of them overrides is overridden with the same value on the other, except the stack size fields themselves. Merging moves as much of the source stack into the destination as fits under the maximum stack size, leaving the remainder in place; splitting creates a new item with part of the count, which then needs a free spot.

## Data contract

Grid: width, height, occupancy array of item references. Item: prototype id, position, size, rotated flag, stack size, max stack size, overridden properties. Operations: rect_free(rect, except), find_free_place(item) returning success and position, move(item, pos), stacks_compatible(a, b), merge(dst, src), split(item, n).

## Implementation sequence

1. Allocate an occupancy array of width times height, initially empty.
2. To add an item, first try merging into compatible stacks already present.
3. If some count remains, scan positions in row order for a free rectangle of the item's size, trying the rotated size if allowed.
4. Write the item into the occupancy cells it covers.
5. For moves, clear the old cells, test the new rectangle ignoring the item itself, and restore on failure.
6. Rebuild the occupancy map from the item list when loading a save rather than storing it.

## Pitfalls and failure modes

Forgetting to exclude the moving item from the free test makes it collide with itself when moved by one cell. Comparing only prototype ids for stacking merges items with different enchantments or durability; compare overridden properties too. Row-major first fit fragments space so a large item will not fit although total free area is enough; offer an auto-sort that re-packs largest first. Rotated items must swap width and height everywhere, including in the occupancy write.

## Performance notes

A free test costs the item's area in lookups; a first-fit scan costs grid area times item area at worst, trivial for inventory sizes. No numbers were measured for this card.

## Test vectors

On a 10 by 6 grid, a 2 by 3 item at (9, 0) does not fit (it ends at x = 11). After placing a 2 by 2 at (0, 0), find_free_place for a 1 by 1 returns (2, 0). Two potion stacks of 7 and 8 with max 10 merge into 10 and leave 5. A sword with an overridden damage value does not stack with a plain sword of the same prototype.

## Alternatives

Slot inventories (a list of N slots) are simpler and suit games without spatial puzzles. Weight-based inventories cap by total weight instead of space. Full rectangle bin packing re-arranges everything for the tightest fit and suits auto-sort buttons.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: peter-kish/gloot (MIT), read at the pinned commits above. This card is the registry's own description of that code.
