---
id: procedural.herringbone-wang-tiles
title: Herringbone Wang tiles
summary: Fills a map with hand-drawn 2 x 1 tiles laid in a herringbone, each picked at random from the tiles whose corner or edge colours match those already fixed, so it never backtracks and hides the grid better than square tiles.
domain: procedural
tags:
  - wang-tiles
  - tiling
  - level-generation
  - dungeon
  - texture-synthesis
status: draft
diagram:
  file: herringbone-wang-tiles.svg
  alt: "Left, a patch of herringbone tiling made of horizontal and vertical 2 by 1 rectangles, each row shifted one square to the right of the row above so the pattern repeats every four rows, with one horizontal tile highlighted and its six corner points labelled a to f. Below, the rule that a corner's colour family depends on its position as (column minus row plus 1) modulo 4, and the two-pass choice: count matching tiles, then pick the m-th. Right, the steps of Sean Barrett's stb_herringbone_wang_tile.h from colouring the corner grid to drawing each tile."
demo:
  id: hbwang
  animated: true
references:
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_herringbone_wang_tile.h
    lines:
      - 603
      - 649
    sha256: 13edf397596ba8b1b553dc61b3bb452df8cb702373ff6ceb06bcf8dd0a3fb62a
    licence: Public domain or permissive grant (dual, see file header)
    note: Tile choice - two passes over the tile list, the first counting tiles that agree with every fixed constraint (negative means free) and the second stopping on a random one of them, then writing its colours back as the new constraints.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_herringbone_wang_tile.h
    lines:
      - 712
      - 747
    sha256: d27d38a8244bff63e5beb9945a9fe0cba85c1573908ef3e29507f0d7e008fdfd
    licence: Public domain or permissive grant (dual, see file header)
    note: Corner mode - every corner point gets a random colour from its family, picked by its position, then a pass breaks up any 3 x 2 block of identical corners to avoid visible repeats.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_herringbone_wang_tile.h
    lines:
      - 749
      - 792
    sha256: 37709030389a4620319c93bb74fb62c5b8812332709f42edc35b6e235c8988d6
    licence: Public domain or permissive grant (dual, see file header)
    note: Herringbone layout - each row starts at an offset set by the row number modulo 4, then repeats a horizontal tile and the start of a vertical tile every four squares, choosing each against its six corner colours.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_herringbone_wang_tile.h
    lines:
      - 256
      - 287
    sha256: d7e1f866331338e0352bade0066ed038f81bf35ca575bea5411e56bad5661e15
    licence: Public domain or permissive grant (dual, see file header)
    note: Constraint types - the four corner types and six edge types, drawn on a horizontal and a vertical tile.
  - kind: doc
    title: Sean Barrett, Herringbone Wang Tiles (articles, tile sets and the library)
    url: https://nothings.org/gamedev/herringbone/
related:
  - procedural.wave-function-collapse
  - procedural.rule-based-autotiling
  - procedural.dungeon-architect
  - procedural.pcg-random
  - procedural.markov-rewrite-rules
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A tile set drawn by hand: horizontal tiles twice as wide as they are tall and vertical tiles twice as tall as they are wide, each tagged with colours on its corners (corner mode) or its edges (edge mode). The colours are labels for "what this border looks like", for example "corridor opens here" or "solid wall". A random number generator and the size of the map to fill. The method assumes the tile set is complete enough that every combination of constraints the layout can produce has at least one matching tile; the library's template generator lays out one tile slot for every combination of the configured colours (times any extra variations), so the artist can fill them all.

## Reference mechanism

Plain Wang tiles are squares whose edge colours must match their neighbours. Laid on a square grid, their seams form long straight lines that the eye picks up. Herringbone tiling uses 2 x 1 rectangles instead, alternating horizontal and vertical ones so that each row is shifted one square along from the row before and the pattern repeats every four rows. The seams are short and staggered instead of running in long straight lines, which hides the grid. Barrett's notes also point out that the layout can give less regular, semi-random connections between areas without any extra code.

stb_herringbone_wang_tile.h fills a map without backtracking. In corner mode it first gives every corner point of the underlying square grid a random colour. Corners fall into four families that depend on position, (column - row + 1) modulo 4, because in a herringbone layout each family always sits at the same place on a tile; each family can have its own number of colours. A clean-up pass looks for 3 x 2 blocks of corners with the same colour and changes one of them, which stops a dominant colour (say, mostly grass) from making the same tile appear side by side. Then it walks the rows: the row number modulo 4 sets where the first horizontal tile starts, and every four squares it places a horizontal tile and the top of a new vertical tile. Each tile has six corners, so it picks, at random, one of the tiles whose six corner colours equal the colours already chosen.

Because all corner colours are fixed up front, every slot's constraints are known before any tile is placed, so tiles can be chosen in any order, including only for the part of a world being visited. Edge mode works the other way: colours start as "free" and are fixed by the tiles already placed. The chooser makes two passes over the tile list, counting the tiles that agree with every fixed colour and then stopping at a random one of them, and writes the chosen tile's colours back into the shared arrays so later tiles must agree with it. If nothing matches, it reports an error rather than retrying.

## Data contract

Tile: width and height (2s x s or s x 2s pixels), six colour labels a to f (corners in corner mode, edges in edge mode), pixels. Tile set: horizontal list, vertical list, short side s, corner mode flag, number of colours per corner or edge type. Map state: corner colours c[row][col] (corner mode) or edge colours h[][] and v[][] starting at -1 (edge mode). choose(list, six constraints): n = count of tiles matching all constraints that are not negative; if n == 0 fail; m = random mod n; return the m-th match and copy its six labels into the constraints. Output: the tiles' pixels written into a w x h image, or tile indices if you place your own art.

## Implementation sequence

1. Decide what the borders mean (corridor openings, terrain types) and how many colours each corner or edge type needs.
2. Generate the template, draw every tile slot by hand and load the tile set back with its colour labels.
3. For corner mode, colour every corner point of the grid at random by its family, then break up repeated 3 x 2 blocks.
4. Walk the herringbone rows: for each horizontal and vertical slot, gather its six labels.
5. Choose a random matching tile (count, then pick the m-th) and draw or record it.
6. Clip tiles at the map edge, or generate a margin and crop.

## Pitfalls and failure modes

A missing combination in the tile set ends generation with an error, because the chooser never backtracks; corner mode with every slot drawn avoids it, edge mode depends on the tiles covering every case. More colours per type means many more tiles to draw, since a tile is needed for each combination of its six labels; the template allows 1 to 4 colours per corner type and 1 to 8 per edge type. Placing tiles out of order is only safe in corner mode, where all constraints exist before any tile is chosen; in edge mode the result depends on the order. The library uses fixed-size global arrays (100 x 100 short sides by default) and is not thread-safe; it also says the weighting option is untested, and it does no validation of its input files, so load only your own tile images. Random choice with no memory can still make large-scale patterns look aimless: it guarantees local fit, not level structure such as a start and an exit.

## Performance notes

Each tile placement is a linear scan of the matching tile list (twice), so the cost is tiles placed x tile count, with no search or backtracking. The map generator allocates no memory. No timings were taken for this card.

## Test vectors

Computed from the cited formulas on 14 Dec 2026. Corner families (column - row + 1) mod 4 for row 0, columns 0 to 5: 1 2 3 0 1 2; row 1: 0 1 2 3 0 1; row 2: 3 0 1 2 3 0. Row offsets: the first horizontal tile in row j starts at column 0 when j mod 4 = 0, otherwise at column (j mod 4) - 4, so rows 0 to 3 start at 0, -3, -2, -1. Chooser: with three matching tiles and a random number 7, the first pass counts n = 3, m = 7 mod 3 = 1, and the second pass returns the second match. Template size: corner mode with 2 colours for every corner type and no extra variations has 2^6 = 64 horizontal and 64 vertical tile slots.

## Alternatives

Plain square Wang tiles, simpler to draw but with visible grid seams. Rule-based autotiling, which picks a tile's look from its neighbours' types rather than generating the layout. Wave function collapse, which propagates constraints and can backtrack, at higher cost. Hand-placed room templates joined by a graph, as in many dungeon generators, which give stronger level structure.
