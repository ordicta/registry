---
id: ai.dijkstra-safety-maps
title: Safety maps for fleeing monsters
summary: Flip a distance map from the player so far-away cells become deep, scan it again with Dijkstra, and let fleeing monsters step downhill; they head for exits and other rooms instead of cornering themselves.
domain: ai
tags:
  - dijkstra-map
  - fleeing
  - pathfinding
  - roguelike
  - grid
status: draft
diagram:
  file: dijkstra-safety-maps.svg
  alt: "Left top, a profile of map values along a corridor running away from the player: the distance map rising from 0, the same values compressed and multiplied by -3 so they fall away from the player, and the second Dijkstra scan smoothing them into a steady downhill slope towards the far end. Left bottom, a small room plan where a naive monster climbing the distance map runs into the nearest corner, while the safety-map monster rolls downhill out through the door. Right, Brogue CE's steps from building cost grids to stepping to the lowest neighbour."
demo:
  id: safetymap
  animated: true
references:
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Time.c
    lines:
      - 1643
      - 1713
    sha256: 137a78fef2223f60ac2c8ce4a9002fe770600252416229dd35a508dba07fdd64
    licence: AGPL-3.0
    note: Cost maps - walls forbidden, deep water costs 5, cells with sleeping or stationary monsters forbidden to monsters, traps and fire forbidden unless the player is immune or levitating.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Time.c
    lines:
      - 1715
      - 1724
    sha256: a8f26a3c23587c5c93599942ae04e8cee7a8a4256653b500a4d79859a7f6f8d8
    licence: AGPL-3.0
    note: First pass - a Dijkstra scan of distance from the player, with the stairs closed off.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Time.c
    lines:
      - 1739
      - 1765
    sha256: 34bde309192eff047caa88b7dcaaa61b4129e90efc9a311ce029945515ad21f6
    licence: AGPL-3.0
    note: The flip - unreached cells set to 150, distance compressed as 50 d / (50 + d), multiplied by -3, cells in loops made 10 safer, then scanned again so the values relax into a downhill field; forbidden cells end at 30000.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Dijkstra.c
    lines:
      - 42
      - 90
    sha256: 75482f1a1bfd9032114e571f79a25c103181ddedc7cae67ab04bf8c84af48af8
    licence: AGPL-3.0
    note: The scan - a sorted linked list of cells acting as the open list; each cell relaxes its 4 or 8 neighbours and re-inserts any that improved, never cutting corners past obstructions.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Dijkstra.c
    lines:
      - 202
      - 207
    sha256: 10d00b4e58bb382d7409ef313ddba115f0e334d26e707733c13d3fc1340b3d2e
    licence: AGPL-3.0
    note: dijkstraScan - seed the list from the existing distance values (any value under 30000 is a goal) and run the update.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Movement.c
    lines:
      - 1499
      - 1543
    sha256: 5e8480a2644f235d19d4a9bda2159080b7878729aab0c83ecc4abf772d8a6b19
    licence: AGPL-3.0
    note: nextStep - pick the neighbour with the largest drop in map value that is passable and not occupied; no drop means no move.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Monsters.c
    lines:
      - 2375
      - 2395
    sha256: 2cdbf0a8a6e02715b1dd97d7357d0c15926af4ff6c84666bf66e81bb8904c8da
    licence: AGPL-3.0
    note: Which map - a monster that is aware of the player uses the shared map rebuilt at most once per turn; one that is not keeps a frozen copy of the map from when it lost track.
  - kind: code
    repo: BrogueCE/BrogueCE
    commit: 66231522a04d5fc71f91e338582e295b1c680ab7
    path: src/brogue/Monsters.c
    lines:
      - 3495
      - 3514
    sha256: c2d7313180f23d4e1cc892a0846d29c9d8ba6556a7d7201201601665471527bc
    licence: AGPL-3.0
    note: Fleeing turn - after blink and summon options, step downhill on the safety map, falling back to a passive move.
  - kind: doc
    title: Brian Walker, The Incredible Power of Dijkstra Maps (RogueBasin)
    url: https://www.roguebasin.com/index.php/The_Incredible_Power_of_Dijkstra_Maps
related:
  - ai.flow-field-pathfinding
  - ai.monster-senses
  - ai.steering-behaviours
  - ai.utility-ai
  - ai.shadowcasting-fov
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A grid map with a movement cost per cell, the player's position, and monsters that move one cell per turn in four or eight directions. A Dijkstra map is a grid where each cell holds the cost of the cheapest path from that cell to the nearest goal; a monster that always steps to its lowest neighbour walks straight to a goal, which is how many roguelikes chase the player. The question here is the reverse: where should a scared monster go? The method assumes the map changes slowly enough that rebuilding one grid per turn is affordable, and that all fleeing monsters run from the same thing (the player and, in Brian Walker's description, the player's allies).

## Reference mechanism

The naive answer is to climb the chase map instead of descending it, moving to whichever neighbour is furthest from the player. That fails: a monster in the middle of a room runs to the nearest corner, because every step into the corner is a step away, and then it is trapped. Brian Walker, Brogue's author, described the fix on RogueBasin as a safety map: take the distance map, multiply every value by a negative number (he suggests around -1.2), and feed the result back into the same Dijkstra scan. Multiplying by a negative number turns the far-away cells into the deepest points, and the second scan lets each cell's value flow downhill from those deep points through the map's actual corridors. A cell next to the player that has a corridor leading to a distant room ends up lower than a corner that is merely a few steps away, so rolling downhill now leads out of the room.

Brogue CE's updateSafetyMap shows how the shipped game tunes this. It builds two cost grids at once, one for the player's movement and one for monsters': walls are forbidden, deep water costs 5, traps and fire are forbidden to monsters, and cells with sleeping or stationary monsters are forbidden to monsters so fleeing monsters do not count on pushing through them. The first scan measures distance from the player using the player's costs, with the stairs closed off. Then every cell a monster can enter is reshaped: cells the player cannot reach become 150, the distance is compressed with 50 d / (50 + d) so that extra distance far away matters less than extra distance nearby, the result is multiplied by -3, and cells that lie on a loop in the dungeon get 10 more safety, because a loop lets a monster keep running instead of meeting a dead end. A second scan with the monsters' costs relaxes the values, and cells monsters cannot enter are set to 30000 so nobody steps into them.

The scan is Joshua Day's version of Dijkstra's algorithm: a doubly linked list of cells kept sorted by value acts as the priority queue; the cell at the front relaxes its four or eight neighbours (never cutting a corner past an obstruction) and any neighbour that improved is moved to its new place in the list, which is close to the front. Seeding takes every cell already below 30000 as a starting value, which is what lets the second pass start from the negative values. A fleeing monster calls nextStep on the safety map, which returns the neighbour with the biggest drop in value that it can actually enter, or no move if nothing is lower. The map is rebuilt at most once per turn and shared; a monster that has lost track of the player keeps a private frozen copy, so it keeps running towards where safety was rather than reacting to a player it cannot see.

## Data contract

Grids W x H of short: cost (positive cost, or forbidden or obstruction markers below zero), dist. dijkstraScan(dist, cost, diagonals): cells with dist < 30000 are seeds; standard relaxation dist[n] = min(dist[n], dist[c] + cost[n]). Safety map: dist = 30000 everywhere, dist[player] = 0; scan with player costs; for each cell monsters can enter: if dist == 30000 then dist = 150; dist = 50 dist / (50 + dist); dist *= -3; if on a loop, dist -= 10; scan again with monster costs; forbidden cells = 30000. Flee: step to the neighbour n maximising safety[here] - safety[n] > 0 that is passable and not occupied.

## Implementation sequence

1. Build cost grids for the threat's movement and for the fleeing monsters' movement.
2. Scan distance from the threat (and its allies) with the threat's costs.
3. Give unreachable cells a fixed finite value, compress large distances, multiply by a negative factor and add a bonus for loops or exits.
4. Scan again with the monsters' costs, starting from those values.
5. Mark cells monsters cannot enter as very high, then let fleeing monsters step to their lowest neighbour each turn.
6. Rebuild once per turn when the threat moves, share the grid between monsters, and give monsters that lose sight a frozen copy.

## Pitfalls and failure modes

Skipping the second scan gives back the naive corner-hugging behaviour, because the flipped map alone has the same shape as the distance map. A multiplier too close to -1 makes the second scan almost undo the flip; too large a magnitude makes monsters run past the player too eagerly; Brogue compresses the distance and uses -3 where the article suggests about -1.2. Leaving unreachable cells at the large sentinel value would make them look infinitely safe; Brogue caps them at 150 before the flip. Counting moving monsters as obstacles makes the map flicker; Brogue only forbids cells holding sleeping, stationary or allied ones. With integer maths, short distances compress to zero (distance 1 becomes 0), so the first step or two away from the player look equally safe. Monsters cornered with no lower neighbour stop; the caller needs a fallback, such as fighting back. A single shared map cannot express different fears (a monster that fears fire and one that does not) without extra grids.

## Performance notes

Two Dijkstra scans over the whole map per turn the player moves, shared by every fleeing monster, so the cost does not grow with the number of monsters. The sorted linked list is fast here because costs are small integers and touched cells re-enter near the front; for large maps or wide cost ranges a bucket queue does the same job. No timings were taken for this card.

## Test vectors

Worked by hand from the cited code on 15 Dec 2026, a straight corridor of cells 0 to 10 with cost 1, the player on cell 0 and no loops. First scan: distances 0 to 10. Reshaped values for cells 1 to 10 (integer maths): 0, -3, -6, -9, -12, -15, -18, -18, -21, -24. Second scan: -15, -16, -17, -18, -19, -20, -21, -22, -23, -24, so a monster anywhere in the corridor steps away from the player towards cell 10; cell 0 is forbidden to monsters and ends at 30000. A cell the player cannot reach ends at 50 x 150 / 200 = 37, times -3 = -111 before the second scan, deeper than any reachable cell fewer than 143 steps from the player, before the loop bonus.

## Alternatives

Climbing the chase map (cheap, but corners monsters). Steering-style flee away from the threat's position, fine in open space and poor in buildings. Picking a destination with influence maps or utility scoring, then pathfinding to it. Flow fields towards hand-placed escape points. Planning with lookahead (for example a short search over both sides' moves) when fleeing must account for the threat's next move.
