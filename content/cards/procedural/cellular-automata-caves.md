---
id: procedural.cellular-automata-caves
title: Cellular automata caves
summary: Make natural-looking cave maps by filling a grid with random rock, smoothing it a few times with a rule that counts each cell's rock neighbours, and then joining any cut-off pockets with short tunnels.
domain: procedural
tags:
  - cellular-automata
  - caves
  - level-generation
  - roguelike
  - flood-fill
status: draft
diagram:
  file: cellular-automata-caves.svg
  alt: "Four small grids in a row show one cave being made. The first is random noise, about half the cells filled as rock. In the second, after one pass of the rule, rock cells with many rock neighbours stay and lonely ones vanish. After four passes the third grid has smooth blobs of rock and open tunnels. The fourth colours each open region a different colour and draws a short dug tunnel joining two regions that were cut off. Below, a 3 by 3 block shows the rule: count the eight neighbours; an empty cell with five or more rock neighbours becomes rock, a rock cell with four or more stays rock."
demo:
  id: cave
  animated: true
references:
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 31
      - 42
    sha256: 8eba6bf69168f9b536d08058b980048862051e43f39e29cff771757763c8f8df
    licence: BSD-3-Clause
    note: Defaults. A cell is born with 5 to 8 live neighbours and survives with 4 to 8, counting 8 neighbours (4 and 6 for hex layouts are options).
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 48
      - 55
    sha256: 8763ec167550e7aeefa974d5c5da6df4295a285b8efc914e2aeb1ae2318dcdd1
    licence: BSD-3-Clause
    note: The first generation sets each cell alive with a given probability from the library's seedable random generator.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 65
      - 93
    sha256: 9ae5ee76b7d5bf0c781b5e390d00697076e232b30c3601d0f5d5efeed624ce1b
    licence: BSD-3-Clause
    note: One generation. Every cell is read from the old map and written to a new one, alive if it survives or is born by the neighbour counts; each call to create() is one more generation.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 112
      - 124
    sha256: 6db41d2777e4de6d0256bf7f599e59856a30906fd59c21c182196e86cc95f5ea
    licence: BSD-3-Clause
    note: Counting neighbours. Positions outside the map are skipped, so they count as empty.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 132
      - 189
    sha256: e808883390eab52ee23fc57637f71f4cd7ddcd5b467122cba6e3826586748794
    licence: BSD-3-Clause
    note: Connecting. Flood fill from a random open cell; while open cells remain unconnected, pick a nearby pair across the gap, dig a tunnel between them and add the newly reached region.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 195
      - 214
    sha256: 41e3a5f16b71b547b841579b3afbe6fcfa1b2854e02b06b0038495e2fbaecfde
    licence: BSD-3-Clause
    note: Choosing what to join. Take a random cell from the smaller of the connected and unconnected sets, find the closest cell in the other set, and accept it once the squared gap is under 64 or after five tries.
  - kind: code
    repo: ondras/rot.js
    commit: 46782e248c2db9d379a5e4f13bb8323f18dff04b
    path: src/map/cellular.ts
    lines:
      - 265
      - 305
    sha256: 99ad4028c9a076ae9216df9f25bbb48cd785f4f510b5c70ed2549b4ce7136ab6
    licence: BSD-3-Clause
    note: The tunnel is L-shaped, dug along x first and then along y, and every dug cell joins the connected set.
  - kind: doc
    title: Johnson, Yannakakis and Togelius, Cellular automata for real-time generation of infinite cave levels (PCGames 2010)
    url: https://www.um.edu.mt/library/oar/bitstream/123456789/22895/1/Cellular_automata_for_real-time_generation_of.pdf
  - kind: doc
    title: RogueBasin, Cellular Automata Method for Generating Random Cave-Like Levels
    url: https://www.roguebasin.com/index.php/Cellular_Automata_Method_for_Generating_Random_Cave-Like_Levels
related:
  - procedural.wave-function-collapse
  - procedural.poisson-disk-sampling
  - procedural.fractal-noise
  - voxels.marching-cubes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Hand-placed rooms or features that must survive, which are stamped in after smoothing rather than smoothed away."
  - "The seed handling elsewhere in generation. The cave step takes a seed and stays deterministic."
---

## Inputs and assumptions

A grid size, a starting rock fraction (usually around 45 to 50 percent), a seed, a neighbour-count rule, and a number of smoothing passes. The output is a 2D map; stacking or extending the rule to 3D neighbourhoods gives voxel caves.

## Reference mechanism

Johnson, Yannakakis and Togelius describe the approach used in their infinite cave game. A 50 by 50 grid starts as floor, and r percent of cells (50 percent in their tests) are turned into rock at random. A cellular automaton (a grid where every cell updates at the same time from its neighbours' states) then runs n times: each cell becomes rock if the number of rock cells among its eight neighbours is at least T, and floor otherwise, with T = 5. Larger n gives wider caves on average. Rock cells touching floor are then marked as walls, and separate floor areas are numbered. The four parameters (r, n, T and the neighbourhood size M) plus the random seed regenerate the same cave exactly. New grids are made the same way next to the current one, joined by a tunnel when no connection exists, and smoothed together with two more passes.

RogueBasin describes the same idea as the 4-5 rule: a wall stays a wall if 4 or more of its eight neighbours are walls, and a floor becomes a wall if 5 or more are, so a tile is a wall if its 3 by 3 block holds at least 5 walls. rot.js's Cellular generator uses exactly these defaults (born with 5 to 8, survive with 4 to 8). Its randomize() fills the first generation with a given probability, each create() call computes one new generation into a fresh map, and cells outside the map are skipped when counting. Its connect() flood-fills from a random open cell, then repeatedly picks a random cell from whichever side (connected or not) is smaller, finds the closest cell on the other side (trying up to five random picks for a gap under 8 cells), digs an L-shaped tunnel between them (along x, then along y), and merges the region it reached.

## Data contract

In: width, height, fill probability, rule (born and survive counts or a threshold), passes, seed, and an edge policy. Out: a grid of rock and floor, optionally region labels, wall flags and the list of dug tunnel cells.

## Implementation sequence

1. Fill the grid with rock at the chosen probability using a seeded random generator.
2. For each pass, count rock neighbours for every cell from the old grid and write the new state into a second grid; swap.
3. Decide how cells beyond the border count (as rock gives closed caves; as nothing, as rot.js does, opens the edges).
4. Label open regions with a flood fill.
5. Join or delete small regions: dig tunnels to the main region, or fill regions below a size limit.
6. Mark walls (rock touching floor) for drawing or meshing.

## Pitfalls and failure modes

Updating in place instead of into a second grid changes the result, because later cells see already-updated neighbours. Caves often come out in separate pieces; RogueBasin lists isolated cave sections as a disadvantage and discusses fixes such as tweaking the rule and flood fill; tunnels (as in rot.js) or filling small pockets are the usual answers. The edge policy matters: with rot.js's defaults a corner cell has at most 3 in-map neighbours, so it can never survive (survival needs 4), and edge cells have at most 5, so the border tends to open up. Very large maps can look less natural or need tuning. Results depend on the random generator, so a seed is only portable with the same generator and order of draws.

## Performance notes

The paper gives the cost as n times w times h times (2M + 1) squared neighbour reads for an n-pass run on a w by h grid with Moore neighbourhood size M. Each pass is independent per cell, so it maps well onto a compute shader or SIMD. Flood fill is linear in the number of cells; rot.js's connect() searches all cells for the closest pair on every join, which grows quickly with many regions. No measurements were taken for this card.

## Test vectors

With the 4-5 rule: an empty cell with 5 rock neighbours becomes rock; an empty cell with 4 stays empty; a rock cell with 4 rock neighbours stays rock; a rock cell with 3 becomes empty. With rot.js's defaults and edges skipped, a corner cell has at most 3 neighbours and is empty after every pass. A solid all-rock grid with edges counted as rock stays all rock; with edges skipped, every corner turns empty after one pass while the other border cells (5 neighbours) stay rock.

## Alternatives

Random walkers ("drunkard's walk") that carve tunnels, which are always connected. Noise thresholds (fractal noise above a level is rock), which tile infinitely without edges. Wave function collapse for hand-authored tile styles. Room-and-corridor generators for built spaces.
