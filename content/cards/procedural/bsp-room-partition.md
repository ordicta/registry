---
id: procedural.bsp-room-partition
title: BSP rooms and corridors
summary: Build a dungeon by cutting the map rectangle in two again and again (a binary space partition), digging one room inside every rectangle that is left, then joining each pair of sibling rooms with a corridor on the way back up the tree.
domain: procedural
tags:
  - dungeon-generation
  - binary-space-partition
  - roguelike
  - rooms-and-corridors
  - level-generation
status: draft
diagram:
  file: bsp-room-partition.svg
  alt: Left top, a 46 by 20 cell map cut by dashed lines into rectangles; each cut is vertical or horizontal and splits one rectangle in two, until the pieces are too small to split. Each final rectangle holds a room, one cell in from its top and left edges. Corridors join each pair of sibling rooms, straight where they overlap and Z-shaped where they do not. Left bottom, the matching binary tree, with the whole map at the root and the rooms as leaves. Right, the steps libtcod's split and its sample's dig pass follow.
demo:
  id: bsp
  animated: true
references:
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/bsp_c.c
    lines:
      - 159
      - 180
    sha256: 040121bf1bac46a7a5e7a981c04d7cdad2772b410d55c15c233259396d2012b6
    licence: BSD-3-Clause
    note: Recursive split - stop when the depth runs out or both sides are under twice the minimum; cut across the long side when the rectangle is too thin or too stretched for the ratio, else pick a random direction; cut at a random spot leaving the minimum on both sides, then recurse.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/bsp_c.c
    lines:
      - 62
      - 77
    sha256: 24b1bb0e95126035c784dbe5269cb536512492406307703a212ea05dc5b5c955
    licence: BSD-3-Clause
    note: Child rectangles - a horizontal cut keeps the parent's x and width and splits y at the cut position; a vertical cut keeps y and height and splits x; each child is one level deeper.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/bsp_c.c
    lines:
      - 117
      - 139
    sha256: e132908af49954b749efbf29fde2d49278eefa278f1a5ebd6f9669dd94a5bf06
    licence: BSD-3-Clause
    note: Inverted level-order walk - collect nodes breadth first, then visit them in reverse, so every child is handled before its parent; the room pass relies on this.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: samples/samples_c.c
    lines:
      - 976
      - 1009
    sha256: 3888f0a969d7d7c09e4081065aadba6cf0ff343a0b6442b93d0fc0078890228f
    licence: BSD-3-Clause
    note: Leaf rooms in the sample - shrink the leaf by one cell on the top and left (the wall), keep off the map edge, optionally pick a random smaller room of at least the minimum size, store the room back into the node and dig it.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: samples/samples_c.c
    lines:
      - 1011
      - 1056
    sha256: 67b2f5785f01dd8c3cbd32b29807efef2a327c1d67d44b43b92cd836cd355ba4
    licence: BSD-3-Clause
    note: Inner nodes in the sample - grow the node to the bounding box of its two children, then dig a corridor between them; straight where their spans overlap on the cut's axis, otherwise Z-shaped, each end dug until it reaches open floor.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: samples/samples_c.c
    lines:
      - 1131
      - 1135
    sha256: b8ba04142af66bca25a706532eb03285802e7f9c42e2eeb711b19d2b3f6d9c1b
    licence: BSD-3-Clause
    note: The sample's settings - split to the chosen depth with the minimum room size plus one for the wall on both axes and a ratio limit of 1.5, then build the map with the inverted level-order walk.
  - kind: doc
    title: RogueBasin, Basic BSP Dungeon generation
    url: https://www.roguebasin.com/index.php/Basic_BSP_Dungeon_generation
  - kind: doc
    title: libtcod documentation
    url: https://libtcod.readthedocs.io/en/latest/
related:
  - procedural.dungeon-architect
  - procedural.cellular-automata-caves
  - procedural.pcg-random
  - procedural.rule-based-autotiling
  - geometry.static-kd-tree
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Many roguelikes need a fresh floor of rooms joined by corridors every time the player goes down the stairs. A binary space partition (BSP) does it by cutting the map into smaller and smaller rectangles, like cutting a sheet of paper in half, then each half in half again. Inputs: the map size in cells, how many times to cut (the depth), the smallest room width and height, how stretched a rectangle may get before it must be cut across its long side (libtcod's ratio, 1.5 in its sample), and a seeded random number generator. Output: a tree of rectangles whose leaves never overlap and together cover the map, one room per leaf, and corridors that connect every room. It assumes a grid of wall and floor cells and rooms that are axis-aligned boxes.

## Reference mechanism

libtcod's split works on one rectangle at a time. It stops if the depth budget has run out or if the rectangle is narrower than twice the minimum width and shorter than twice the minimum height, because then no cut could leave two legal halves. Otherwise it chooses the direction. If the rectangle is too short to cut horizontally, or wider than its height times the ratio, it must be cut with a vertical line. If it is too narrow, or taller than its width times the ratio, it must be cut with a horizontal line. Only when neither rule applies does a coin flip decide. The cut position is a random whole number that leaves at least the minimum size on each side. The two children copy the parent's extent on the uncut axis and split the other axis at the cut, and the function then repeats on each child with one less cut to spend. The ratio rules are what keep rooms from turning into long thin strips.

libtcod's sample then visits the tree with an inverted level-order walk, which handles every child before its parent. At a leaf it shrinks the rectangle by one cell on the top and left so neighbouring rooms keep a wall between them, keeps clear of the outer edge, optionally picks a smaller random room inside, and digs it. It also writes the room's box back into the node. At an inner node it first grows the node's box to cover both children's rooms, then digs one corridor between the two children. If the children's spans overlap across the cut, a straight corridor runs through a random point in the shared span. If they do not overlap, it digs a Z shape: out from one child, along the gap, and into the other. Each end keeps digging until it reaches open floor, so it always meets a room or an earlier corridor. Because every parent links its two subtrees, the corridors form a tree and every room can be reached.

## Data contract

Node: x, y, width, height, the cut's direction and position, its level, and two children (or none for a leaf). Inputs: map size, depth, minimum width and height, ratio limits for each direction, seed. Output: the tree, plus a grid where dug cells are floor. After the room pass, a node's box holds its room (leaves) or the bounding box of its children's rooms (inner nodes), not the original partition.

## Implementation sequence

1. Start with one node covering the whole map.
2. Split: if the depth is 0, or the node is under twice the minimum size on both axes, stop.
3. Choose the direction: forced across the long side by the size and ratio rules, otherwise random.
4. Pick a random cut position that keeps the minimum size on both sides; make the two children; recurse with depth minus one.
5. Visit the nodes children first (inverted level order or post-order).
6. Leaf: choose a room inside the rectangle, keeping a one-cell wall on two sides; dig it; store its box in the node.
7. Inner node: set its box to the bounding box of both children; dig a straight corridor if they overlap across the cut, otherwise a Z-shaped one, digging each end until it reaches floor.
8. Place stairs, items and monsters using the room list.

## Pitfalls and failure modes

The result looks like a grid of boxes because every room sits inside its own rectangle and corridors only link siblings; maps feel samey without random room sizes, merged rooms or extra links. There are no loops: the corridors form a tree, so every dead end means backtracking. Corridors chosen at random positions can run along the side of a room and carve it into an odd shape. If the minimum size is too small for the wall margin, a leaf can end up with no room; libtcod's sample adds one to the minimum size for the wall for this reason. The random generator must be seeded, or a floor cannot be rebuilt from its seed for replays or bug reports. A deep tree on a small map hits the size limit first, so the depth is a cap, not a room count.

## Performance notes

Each cut is a few compares and one or two random numbers, and a tree of depth k has at most 2^k leaves, so building it is tiny next to digging the grid. Digging touches each room and corridor cell once, plus the extra cells walked while a corridor end searches for floor. No timings were taken for this card.

## Test vectors

JavaScript port of libtcod's split rules, run on 15 Dec 2026, with the sample's settings (minimum size 5 on both axes, ratio 1.5). A 46 x 20 rectangle is always cut with a vertical line (46 is more than 20 x 1.5), with the cut between x = 5 and x = 41. A 20 x 46 rectangle is always cut with a horizontal line. A 12 x 12 rectangle gets a random direction. A 9 x 30 rectangle is too narrow for a vertical cut, so it is cut horizontally. A 12 x 9 rectangle is too short for a horizontal cut, so it is cut vertically. A 9 x 9 rectangle is not cut. Splitting 46 x 20 to depth 8 with a seeded generator (mulberry32 in place of libtcod's Mersenne Twister) for seeds 1 to 100 gave between 18 and 28 leaves, 23.07 on average; no leaf was narrower than 5 cells and the most stretched leaf was 3 times longer than it was wide. Room pass in the sample, leaf (0, 0, 30, 50) on an 80 x 50 map with walls on: the room covers x 1 to 29 and y 1 to 48 (the bottom row is kept as the outer wall).

## Alternatives

Random room placement with rejection and a corridor graph (for example a minimum spanning tree plus a few extra edges) gives loops and less regular layouts. Cellular automata give caves rather than rooms. The dungeon carving card fills a grid with rooms and passages, then adds loops and chokepoints. Graph-first generation plans the rooms and locks as a graph before placing them, which gives control over pacing. Wave function collapse follows local tile rules but does not ensure global connectivity on its own.
