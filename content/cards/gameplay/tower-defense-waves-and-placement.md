---
id: gameplay.tower-defense-waves-and-placement
title: "Tower defence: placement on buildable cells and wave spawning"
summary: "Run a tower defence where enemies follow fixed roads through a grid, towers can only be built on free grass cells beside the road, waves spawn groups of enemies on timers, and each tower picks a target by range, reach and priority."
domain: gameplay
tags:
  - tower-defense
  - waves
  - placement
  - targeting
  - paths
  - discovered-via-game-dna
status: draft
diagram:
  file: tower-defense-waves-and-placement.svg
  alt: "Outline of Tower defence: placement on buildable cells and wave spawning. Left: the 6 steps of the implementation sequence in order, from \"Load the map, mark road cells from the waypoint paths and build rounded path polylines\" to \"Count down to the next wave when spawning ends, and pay rewards when a wave is cleared\". Right: the implementation it describes: Game DNA tower placement and wave spawner module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/tower-defense/module/tower-defense.js"
    lines: [274, 290]
    sha256: 63074e8105081c4ded04e3e3e99eab067e4421e333c93002ce63dc538156ea4f
    licence: MIT
    note: "Cell lookup and the build check: outside the map, road, water or blocked terrain, occupied, unknown type or not enough gold."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/tower-defense/module/tower-defense.js"
    lines: [326, 342]
    sha256: 68999552608beeb1163087e69ee4adc93bf6f750ff8aad0b06793d9dfab659a9
    licence: MIT
    note: "Targeting: candidates are living enemies in range the tower can hit, chosen by first, strongest or nearest with tie breaks."
implementations:
  - id: lucemia-game-dna-tower-defense
    variant: "Game DNA tower placement and wave spawner module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module with maps given as character rows and waypoint paths, waves as groups with count, gap, delay and path, and tower and enemy tables. It moves enemies along rounded paths, spawns wave groups on timers, offers an early-call bonus, runs tower targeting and damage with armour, and ends in a win or loss. It is seeded and stepped by frames."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/tower-defense/module/tower-defense.js"
        lines: [412, 445]
        sha256: 95a62826d2ea0b3f04cd964f5eb0a5f37905d0e0d946abc57a32b3a2688172df
        licence: MIT
        note: "Calling and starting a wave, creating one spawner per group, and spawning enemies as each group's timer passes its gap."
related:
  - ai.flow-field-pathfinding
  - gameplay.grid-movement-and-attack-range
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

A grid map with a fixed road from an entry to a defended gate, possibly with more than one path. Towers are placed by the player on buildable cells and cannot block the road, so enemies never need to repath. Content is data: tower types with levels, enemy types, maps and waves. The game advances in fixed steps.

## Reference mechanism

A map is rows of characters: grass that can be built on, decorations, trees, rocks, bushes, water and open cells that cannot be built on. Paths are lists of waypoint cells with straight runs; each is turned into a dense polyline with rounded corners and cumulative lengths, so enemies move by distance along the path and turn smoothly.

A build request checks the cell in order: inside the map, not on the road, grass rather than water or blocking terrain, not already occupied by a tower, a known tower type, and enough gold. Any failure returns a reason, which the interface can show.

A wave is a list of groups, each with an enemy type, count, gap between spawns, optional delay after the wave starts, and a path, or alternating paths. Starting a wave creates one spawner per group. Each step, spawners advance their timers and spawn while enemies remain and the timer has passed the next gap. When all groups of the current wave are out, a countdown to the next wave starts, and calling the next wave early can pay a bonus based on the remaining countdown. A wave is cleared when all its enemies are spawned and none remain, paying its reward. When the last wave is done and no enemies remain, the game is won; lives lost when enemies reach the gate lead to a loss.

Each tower picks a target among living enemies in range that it can hit, respecting air and ground capability. Priority is first, meaning least road left to the gate, strongest, meaning most current health, or nearest. When two targets tie, the one closer to the exit wins, and if they are still equal the one spawned first is chosen. Damage per hit is the tower damage minus armour, at least 1 unless piercing, capped at remaining health. Tower kinds include single shots, splash shells that aim where the enemy will be, slowing shots and chain lightning.

## Data contract

Map: rows, paths, starting gold and lives. Wave: groups with enemy, count, gap, delay and path, reward, health multiplier. Tower: kind, levels with cost, damage, range, rate, type and kind fields, air and ground flags, priority. Enemy: health, speed, armour, reward, lives lost on leak, flying flag. State: towers, enemies, spawners, gold, lives, wave counters, phase.

## Implementation sequence

1. Load the map, mark road cells from the waypoint paths and build rounded path polylines.
2. Check build requests against road, terrain, occupancy, tower type and gold.
3. Start a wave by creating a spawner for each group.
4. Each step, spawn from each group when its timer passes the gap, and move enemies along their paths.
5. For each tower, choose a target by range, capability and priority, then fire and apply damage with armour.
6. Count down to the next wave when spawning ends, and pay rewards when a wave is cleared.
7. End with a win after the last wave or a loss when lives run out.

## Pitfalls and failure modes

Allowing towers on the road lets players block paths and needs pathfinding. Spawning by frame count instead of time makes waves depend on frame rate. Targeting enemies that have not entered or are already dead wastes shots. Forgetting tie breaks makes targeting differ between runs. Splash shells aimed at the current position miss moving enemies.

## Performance notes

Each tower checks all living enemies when choosing a target, so cost grows with towers times enemies. Paths are sampled once. No timings were taken for this card.

## Test vectors

From the module's documented example on 15 Dec 2026: a level-1 bolt tower dealing 14 damage against an enemy with armour 2 deals 12. A frost tower dealing 5 with piercing ignores armour and deals 5.

## Alternatives

Maze-style tower defence where towers block and enemies repath. Flow-field movement for many enemies toward a goal. Lane defence where enemies walk fixed lanes and towers sit in them.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
