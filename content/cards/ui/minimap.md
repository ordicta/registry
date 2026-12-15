---
id: ui.minimap
title: "Minimap that fills in as the player explores"
summary: "Draw a small corner map of the level from a cached image of the tile grid, hide unexplored cells under a dithered cover with a soft edge, mark the player and points of interest, and place the map clear of the HUD."
domain: ui
tags:
  - minimap
  - exploration
  - fog
  - hud
  - markers
  - discovered-via-game-dna
status: draft
diagram:
  file: minimap.svg
  alt: "Outline of Minimap that fills in as the player explores. Left: the 6 steps of the implementation sequence in order, from \"Read the level grid and bake one terrain image per zoom level\" to \"Place the map in a corner clear of HUD rectangles, sliding, switching corners or shrinking as needed\". Right: the implementation it describes: Game DNA minimap module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/minimap/module/minimap.js"
    lines: [184, 204]
    sha256: 0efc3833b13044d409955e26b86239f38113f9809a10d8239a43706e447aa95d
    licence: MIT
    note: "Rebuilding the unexplored cover with a checker dither, softer where an unexplored cell touches explored ones, and revealing an elliptical area."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/minimap/module/minimap.js"
    lines: [319, 330]
    sha256: 2a7faae4bab41ca75a194749138001ee8b1a84c4bae9a7fb047221ed6b6e7a7c
    licence: MIT
    note: "The cached terrain image for one zoom level, drawn per cell from the grid."
implementations:
  - id: lucemia-game-dna-minimap
    variant: "Game DNA minimap module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that bakes the level grid once per zoom into a cached image, tracks explored cells itself or reads them from a fog-of-war module, draws the player arrow, markers and rim arrows to off-map goals, offers zoom levels and a full-map view, and moves or shrinks the corner map so it never covers HUD rectangles."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/minimap/module/minimap.js"
        lines: [269, 303]
        sha256: aece013d5869ff0d589a7a9796319f2e54d4be7a17584097ccabcd73e25cd0d5
        licence: MIT
        note: "Placing the corner map: try the chosen corner, slide past HUD rectangles, try other corners, then shrink."
related:
  - ai.shadowcasting-fov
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

A level described as a grid of cell kinds (floor, wall, water, door and so on), or as collision rectangles. The game reports the player's world position and facing, a list of markers with kinds such as goal, enemy, item, person and exit, and optionally the camera's world rectangle and the screen rectangles of HUD elements. The minimap only reads the game and never changes it.

## Reference mechanism

The level is drawn once into an offscreen image for each zoom level, at a fixed number of map pixels per cell. Each cell is filled with the colour of its kind, with small hashed speckles on open ground, round clumps for trees at larger scales, and edge lines where blocking cells or water meet open ground. Later frames blit the cached image instead of redrawing cells.

Exploration is stored as one flag per cell. Each update, when the player has moved at least half a cell, cells inside an ellipse around the player are marked explored; in side-on levels the ellipse is wider than tall. If the game supplies the camera rectangle, cells on screen are revealed too. Alternatively the explored flags can be copied from a separate fog-of-war system, scanning a few rows per update so the copy is spread over time. The unexplored cover is a second cached image at one pixel per cell: unexplored cells get one of two dark shades in a checker pattern, and unexplored cells touching explored ones are partly transparent, so the boundary is soft rather than a hard box.

The corner map shows a window of the cached image centred on the player, clamped so it does not scroll past the level edge. On top it draws corner brackets for the camera view, markers, and an arrow for the player pointing the way the player faces. Markers in unexplored cells are hidden unless marked always visible. A tracked marker outside the window gets an arrow on the rim pointing toward it. Zoom levels can be given, or chosen automatically so the closest level still shows at least 1.5 times the camera view. A full-map view shows the whole level with a legend and the explored share.

Placement starts in the chosen corner of the play area. If HUD rectangles overlap, the map slides along the edge past them, then tries other corners, then shrinks, and is skipped if no room remains. While the player sprite is under the map, the map image fades toward its backing while the frame and arrows stay mostly visible.

## Data contract

Inputs: grid size and cell size, cell kind lookup or rectangles, player position and facing, markers with id, kind, position and flags, optional camera rectangle, HUD rectangles, optional fog source. Settings: mode (top-down or side-on), corner, size fraction, zoom levels, reveal radius, fade strength. State: explored flags, cached terrain image per zoom, cached cover image. Output: the drawn map and its screen rectangle.

## Implementation sequence

1. Read the level grid and bake one terrain image per zoom level.
2. Keep an explored flag per cell and reveal an ellipse around the player as it moves, plus the visible camera area.
3. Rebuild the dithered unexplored cover when flags change, with softer alpha at the frontier.
4. Choose the window centred on the player and blit terrain and cover into the map rectangle.
5. Draw camera brackets, visible markers, the player arrow and rim arrows for off-map tracked markers.
6. Place the map in a corner clear of HUD rectangles, sliding, switching corners or shrinking as needed.
7. Fade the map image while the player is underneath it.

## Pitfalls and failure modes

Redrawing every cell each frame wastes time on large levels; cache per zoom. Using screen coordinates instead of world coordinates for the player or markers puts them in the wrong place. A hard edge on the unexplored cover looks like a box. Showing markers in unexplored cells gives away hidden content. Letting the map cover health bars or touch buttons hides important HUD. Updating exploration only when rendering, rather than every fixed step, leaves the map unexplored after a fast-forward.

## Performance notes

Baking costs one pass over the cells per zoom level and is cached. Each update reveals a small area around the player, and the cover is rebuilt only when exploration changes. Drawing is a few image blits plus markers. No timings were taken for this card.

## Test vectors

Worked from the cited code on 15 Dec 2026. With a cell size of 16 world pixels, a player at world position (100, 60) is in cell (6, 3). At 2 map pixels per cell, the centre of that cell is at 13, 7 map pixels from the map's top-left if the window starts at the level origin. An unexplored cell with an explored neighbour gets alpha 150 of 255; one touching explored cells only diagonally gets 205; others stay fully opaque.

## Alternatives

A rotating radar centred on the player for racing or flight games. A separate overlay map opened with a key instead of a corner map. Drawing the minimap from a rendered top-down camera view rather than from the tile grid.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
