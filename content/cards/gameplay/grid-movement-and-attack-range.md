---
id: gameplay.grid-movement-and-attack-range
title: "Tactics grid movement range, stopping tiles and attack fringe"
summary: "Show where a unit on a square tactics grid can move by searching outward with terrain costs, separate the tiles it can reach from those it can stop on, and mark the extra tiles it could attack from any stopping tile as a fringe."
domain: gameplay
tags:
  - tactics
  - grid
  - movement-range
  - pathfinding
  - turn-based
  - discovered-via-game-dna
status: draft
diagram:
  file: grid-movement-and-attack-range.svg
  alt: "Outline of Tactics grid movement range, stopping tiles and attack fringe. Left: the 6 steps of the implementation sequence in order, from \"Start a cheapest-first search at the unit's tile\" to \"Draw reachable, fringe and path overlays under the units\". Right: the implementation it describes: Game DNA grid movement range and path arrow module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/grid-range-path/module/grid-range-path.js
    lines:
      - 95
      - 120
    sha256: de4e80c1d66c2cd94806835636a8573463d5f41323109de6efcab8170aca4541
    licence: MIT
    note: "Range search: cheapest-first expansion over four neighbours with terrain costs, enemies blocking and allies passable, then stopping tiles and the attack fringe."
implementations:
  - id: lucemia-game-dna-grid-range-path
    variant: "Game DNA grid movement range and path arrow module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module for tactics maps that computes reachable, stoppable and attackable tiles for the selected unit, draws them as coloured overlays, builds a path arrow to the cursor that the player can extend tile by tile, and runs the select, move, command and cancel flow with a one-step back from the command menu."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/grid-range-path/module/grid-range-path.js
        lines:
          - 121
          - 128
        sha256: af91e9ed626ea8de003b227aafffd6e0b8677820b0fa5704f1b27ee1cae40262
        licence: MIT
        note: "Path cost and rebuilding the cheapest path by following predecessor links."
related:
  - ai.jump-point-search
  - gameplay.energy-turn-system
  - gameplay.single-step-undo
  - ai.shadowcasting-fov
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

A square grid tactics map. Each tile has a movement cost for a given unit, with a high value meaning impassable. Units occupy tiles and belong to sides. Each unit has a movement allowance and a weapon range given as minimum and maximum distances in tiles. The game supplies tile cost, occupancy, sides and unit stats; the range display is recomputed when a unit is selected.

## Reference mechanism

Tactics games show three regions when a unit is selected: where it can go, where it can end its move, and where it could attack. In the Game DNA module the reachable tiles come from a cheapest-first search, Dijkstra's algorithm, starting at the unit's tile with cost 0. The search repeatedly takes the open tile with the lowest cost and looks at its four neighbours. A neighbour off the map is skipped. A neighbour occupied by an enemy blocks passage; an ally can be passed through. Impassable terrain is skipped. The cost to enter the neighbour is added, and the neighbour is kept if the total is within the movement allowance and cheaper than any cost already recorded, storing the previous tile so paths can be rebuilt.

Reachable is not the same as stoppable. After the search, a reachable tile is stoppable only if it is empty or holds the unit itself, because a unit cannot end its move on an ally. The attack fringe is every tile within the weapon's minimum and maximum Manhattan distance of any stoppable tile, excluding tiles the unit can reach. It shows the threat area beyond movement.

The path to the cursor follows predecessor links back to the start. If the cursor moves to a neighbouring tile of the current path end and the extra cost fits the allowance, the path extends; if the cursor moves back onto the path, the path is cut there; otherwise the cheapest path is rebuilt. Moving and then choosing back from the command menu returns the unit to its starting tile and reopens the selection.

## Data contract

Inputs: grid size, cost(tile, unit), occupant(tile), side checks, movement allowance, weapon range [min, max]. Outputs: reachable tiles with cost and predecessor, stoppable tiles, fringe tiles, path to the cursor and its cost. Selection state: idle, selected, walking, command menu.

## Implementation sequence

1. Start a cheapest-first search at the unit's tile.
2. Expand to four neighbours, skipping enemies and impassable tiles, and record cheaper totals within the allowance.
3. Mark reachable tiles without another unit as stoppable.
4. Add tiles within weapon range of stoppable tiles, outside the reachable set, to the fringe.
5. Rebuild paths from predecessor links and let the cursor extend or cut the path.
6. Draw reachable, fringe and path overlays under the units.
7. Support moving back to the start from the command menu.

## Pitfalls and failure modes

Treating allies as blocking traps units behind their own side. Letting units stop on allies causes overlaps. Including reachable tiles in the fringe muddies the display. Using straight-line distance for weapon range gives a different shape from the Manhattan range most grid tactics use. A plain breadth-first search gives wrong ranges when terrain costs differ.

## Performance notes

The search visits each reachable tile a small number of times; on maps of a few hundred tiles it is instant, even with a linear scan for the cheapest open tile. A heap helps only on much larger maps. No timings were taken for this card.

## Test vectors

Worked from the cited search on 14 Dec 2026. On an open grid with cost 1 per tile and movement 3, the reachable tiles form a diamond of Manhattan radius 3: 1 + 4 + 8 + 12 = 25 tiles including the start. If an ally stands one tile east, that tile is reachable but not stoppable. With weapon range 1, the fringe is the ring of tiles at Manhattan distance 4 from the start, minus any reachable tiles.

## Alternatives

Breadth-first search when every tile costs the same. Jump and climb costs on height maps, where height differences limit movement. Threat range overlays that show where enemies could attack.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
