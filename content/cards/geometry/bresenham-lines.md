---
id: geometry.bresenham-lines
title: Bresenham lines on a grid
summary: Walk the grid cells of a straight line between two cells using only integer adds and one sign test per step, stepping sideways only when an error counter goes negative; the basis of tile line of sight and ray-cast field of view.
domain: geometry
tags:
  - rasterisation
  - grid
  - line-of-sight
  - roguelike
  - integer-maths
status: draft
diagram:
  file: bresenham-lines.svg
  alt: "Left, a grid with a straight line drawn from cell (0, 0) to cell (9, 4). The cells the Bresenham method picks are filled: one per column, moving up a row only at some steps. Next to each column the error counter is written, dropping by twice the rise each step and jumping back up by twice the run when it goes below zero. Below the grid, a small example where the line from (0, 0) to (2, 1) passes through a different middle cell from the line traced back from (2, 1). Right, the setup and per-step rules libtcod uses."
demo:
  id: bresenham
  animated: true
references:
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/bresenham_c.c
    lines:
      - 36
      - 64
    sha256: 9f967d51adb975516bbbc898b239f75b6306f27ff335344bdbaed63b2d705a70
    licence: BSD-3-Clause
    note: Line setup - keep both ends, the deltas and their signs as steps, start the error counter at the length of the longer axis, then double both deltas so the arithmetic stays in whole numbers.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/bresenham_c.c
    lines:
      - 65
      - 86
    sha256: b14d69ef1cc6902573becfebcc66f3eeec59da086e4888839f30cce76feba60d
    licence: BSD-3-Clause
    note: One step - stop if the end is reached on the major axis, otherwise move one cell on it, subtract twice the minor delta from the error, and if the error went negative also move one cell on the minor axis and add twice the major delta back.
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/fov_circular_raycasting.c
    lines:
      - 48
      - 81
    sha256: b778f9bf66fb9d33fb9a24f7f8d4c47636fa3dae5d476cd842ddc1c8da9543f9
    licence: BSD-3-Clause
    note: Casting one line-of-sight ray - step a Bresenham line from the viewer, stop at the map edge or beyond the radius, mark each transparent cell visible, and stop at the first wall (marking it visible if walls should be lit).
  - kind: code
    repo: libtcod/libtcod
    commit: 763ed83ce6f1528449f74e1e7e5206b28ae4699b
    path: src/libtcod/fov_circular_raycasting.c
    lines:
      - 100
      - 113
    sha256: 24b831a25eb39238b79555341b601c64f30910fd6fdc537393af1bc8093b71f6
    licence: BSD-3-Clause
    note: Field of view by rays - cast one line to every cell on the border of the square around the viewer, going round all four sides.
  - kind: doc
    title: J. E. Bresenham, Algorithm for computer control of a digital plotter (IBM Systems Journal, 1965)
    url: https://ieeexplore.ieee.org/document/5388473
  - kind: doc
    title: libtcod documentation
    url: https://libtcod.readthedocs.io/en/latest/
related:
  - voxels.dda-grid-traversal
  - ai.shadowcasting-fov
  - ai.monster-senses
  - gameplay.grid-movement-and-attack-range
  - tooling.pixel-perfect-strokes
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Grid games keep asking which cells a straight line passes over: can this archer see that goblin, which tiles does a thrown spear cross, which screen dots a laser lights up. Bresenham's method, published in 1965 for driving a pen plotter, answers it with whole-number adds and compares only, no division or floating point. Inputs: two cells, each an integer x and y. Output: a list of cells from the first to the last, exactly one cell per step along the longer axis, with each step moving to one of the 8 neighbours. It assumes square cells and that a thin line touching a cell only at a corner does not count as passing through it.

## Reference mechanism

Call the axis with the larger difference the major axis. The line must advance one cell on that axis every step, so the only question each step is whether to also move one cell on the minor axis. libtcod keeps one integer error counter for that.

Setup works out the differences in x and y and their signs (plus one, minus one or zero), which become the step directions. The error starts at the length of the major axis, and both differences are then doubled; doubling lets the method compare against a halfway point without fractions. Each step first checks whether the major coordinate has reached the end and stops if so. Otherwise it moves one cell along the major axis and subtracts twice the minor difference from the error. If the error has gone negative, the true line has drifted more than half a cell away on the minor axis, so it also moves one cell on the minor axis and adds twice the major difference back. The step function returns each new cell in turn and a flag when the end is reached; the start cell is not returned by the step, so callers that need it handle it separately.

libtcod uses these lines for one of its field-of-view modes. From the viewer it casts a line to every cell on the border of the square around them (or of the map), walking all four sides. Along each line it marks transparent cells as visible and stops at the first wall, optionally marking the wall itself visible, and it also stops at the map edge or beyond the view radius. Cells near the viewer are crossed by many rays, so they are rarely missed; cells far away can fall between neighbouring rays. The library also offers shadowcasting and permissive modes.

## Data contract

Line state: current x and y, end x and y, step x and y (each minus one, zero or plus one), doubled delta x and y, and the error counter, all integers. Input: start and end cells. Output: one cell per call until a done flag. For field of view: a map of cells with a transparent flag and a visible flag, a viewer position and an optional radius.

## Implementation sequence

1. Compute dx = x1 - x0 and dy = y1 - y0, and their signs as the step directions.
2. Pick the major axis as the one with the larger absolute difference; set error = that absolute difference; double dx and dy.
3. Step: if the major coordinate equals its end value, stop. Else move one cell on the major axis and subtract the absolute doubled minor difference from the error.
4. If error < 0, move one cell on the minor axis and add the absolute doubled major difference to the error.
5. Emit the new cell; emit the start cell yourself if it is needed.
6. Line of sight: walk from viewer to target and fail on the first opaque cell before the target.
7. Ray-cast field of view: cast to every border cell of the square around the viewer, marking cells visible until each ray hits a wall.

## Pitfalls and failure modes

A line from A to B can visit different cells from the line from B to A: with libtcod's rules, the line from (0, 0) to (2, 1) passes (1, 0), but the line back from (2, 1) passes (1, 1). If visibility uses such lines, a monster can see the player while the player cannot see it; always trace from the same end (for example from the viewer), or use a symmetric method. Bresenham lines move diagonally between cells that touch only at a corner, so a ray can slip between two diagonal wall cells. Ray-cast field of view leaves gaps far from the viewer and produces odd shapes around pillars; shadowcasting (see that card) covers every cell once. For a ray moving through a 3D voxel world, or one that must visit every cell it touches, the grid traversal by Amanatides and Woo (see that card) is the right tool.

## Performance notes

Each step is one compare for the end, one add on the major axis, one subtract, one sign test and on average a fraction of a second add: a few integer operations, with nothing kept beyond the state. Ray-cast field of view casts one ray per border cell, about 8r rays for radius r, each up to r cells long, so the cost grows with r squared, and cells near the viewer are visited many times. No measured numbers for libtcod.

## Test vectors

JavaScript port of libtcod's setup and step, run on 15 Dec 2026 (start cell included in the lists). (0, 0) to (5, 2): (0, 0), (1, 0), (2, 1), (3, 1), (4, 2), (5, 2). (0, 0) to (-3, 7): (0, 0), (0, 1), (-1, 2), (-1, 3), (-2, 4), (-2, 5), (-3, 6), (-3, 7). (0, 0) to (4, 4): the diagonal (0, 0), (1, 1), (2, 2), (3, 3), (4, 4). (0, 0) to (6, 0): seven cells along x. (2, 3) to (2, 3): only the start cell. (0, 0) to (2, 1): (0, 0), (1, 0), (2, 1); the reverse (2, 1) to (0, 0): (2, 1), (1, 1), (0, 0). Over all end cells within 8 cells of the origin in x and y, 112 of the 289 lines cover a different set of cells when traced in the opposite direction.

## Alternatives

Amanatides and Woo grid traversal (DDA): visits every cell the exact line touches, works with fractional start points and in 3D, at the cost of a few floating-point compares. Supercover lines: also include cells crossed at corners, closing diagonal gaps. Symmetric shadowcasting and permissive field of view: complete, symmetric visibility over a whole area rather than per ray. Xiaolin Wu's line: anti-aliased drawing for graphics, not for game logic.
