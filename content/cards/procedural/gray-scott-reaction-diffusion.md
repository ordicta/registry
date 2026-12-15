---
id: procedural.gray-scott-reaction-diffusion
title: Gray-Scott reaction-diffusion
summary: Grow spots, stripes and coral-like patterns by simulating two chemicals on a grid, where each cell spreads to its neighbours, one chemical turns the other into more of itself, and a feed rate and a kill rate choose which pattern appears.
domain: procedural
tags:
  - reaction-diffusion
  - simulation
  - pattern
  - texture
  - gpu
status: draft
diagram:
  file: gray-scott-reaction-diffusion.svg
  alt: "Left, a five-cell plus-shaped stencil: a centre cell holding two amounts, u and v, and its four neighbours. Arrows show diffusion from the neighbours into the centre. Beside it, the two update equations (u spreads at 0.2097, v at 0.105) and notes: u plus two v becomes three v, F feeds u, F plus k removes v. Below, a strip of small pattern swatches labelled with feed and kill pairs. Right, the steps the jsexp shader follows: 5-point Laplacian, update u and v, write to the other texture, eight steps per frame."
demo:
  id: grayscott
  animated: true
references:
  - kind: code
    repo: pmneila/jsexp
    commit: 09dca9404667417201017501498f2833622e51d3
    path: grayscott/index.html
    lines:
      - 25
      - 67
    sha256: 395b13ab8f2db9c3e673c6570f21cf6659171eb8e16c9647c2c3c500286f25dd
    licence: BSD-3-Clause
    note: The update shader - read u and v (red and green) for the cell and four neighbours, form the 5-point Laplacian, change u by 0.2097 Lu - u v^2 + feed (1 - u) and v by 0.105 Lv + u v^2 - (feed + kill) v, scale by the time step, and set v = 0.9 near the brush.
  - kind: code
    repo: pmneila/jsexp
    commit: 09dca9404667417201017501498f2833622e51d3
    path: grayscott/grayscott.js
    lines:
      - 187
      - 225
    sha256: e200441def6c5caadd12b1ae4d3c815839cb606903318ef98695b4639103992a
    licence: BSD-3-Clause
    note: The frame loop - time step from elapsed milliseconds divided by 20, capped at 0.8; eight update passes per frame that ping-pong between two floating-point render targets (set up with wrap-around edges); then a colouring pass maps the result through a gradient.
  - kind: doc
    title: Karl Sims, Reaction-Diffusion Tutorial
    url: https://www.karlsims.com/rd.html
related:
  - procedural.physarum-slime-mold
  - procedural.cellular-automata-caves
  - physics.stable-fluids
  - procedural.worley-noise
  - procedural.fractal-noise
  - physics.falling-sand-cellular-automaton
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A 2D grid (a texture) where every cell stores two amounts between 0 and 1: u, a "food" chemical, and v, a chemical that consumes it. Two constants, the feed rate F and the kill rate k, plus two diffusion rates and a time step. The grid starts mostly as u = 1 and v = 0 with a few seeded patches of v. The jsexp demo stores u and v in the red and green channels of floating-point textures whose edges wrap around.

## Reference mechanism

Each step, every cell changes for three reasons. Diffusion: each chemical evens out with the neighbours. The shader measures this with the 5-point Laplacian, the sum of the four neighbours minus four times the cell itself, which is positive when the cell holds less than its surroundings. In jsexp u spreads at 0.2097 and v at 0.105, so the food spreads about twice as fast. Reaction: where both are present, one u and two v become three v, so the rate is u times v squared; it removes that much u and adds that much v. Feed and kill: u is topped up at rate F towards 1 (F times 1 minus u) and v is removed at rate F plus k. The new values are the old ones plus the time step times those changes.

The balance of F and k decides the pattern. Low feed with moderate kill gives isolated spots that split like cells; other pairs give worm-like stripes, mazes, waves or holes. jsexp ships a list of preset pairs (its default is F 0.037, k 0.06) and lets the user paint v with the mouse. Its frame loop runs eight update passes per frame, each reading one texture and writing the other, with the time step taken from elapsed milliseconds divided by 20 and capped at 0.8, then a separate pass colours the field through a gradient. The tutorial by Karl Sims explains the same equations with pictures of the parameter map.

## Data contract

State: two float values per cell, double-buffered. Constants: diffusion rates for u and v, F, k and the time step. Each output cell depends only on the previous values of itself and its four neighbours, so all cells update in parallel. Boundary handling (wrap-around in jsexp) decides whether patterns tile.

## Implementation sequence

1. Create two float textures (or arrays) and fill them with u = 1, v = 0.
2. Seed v in a few spots or let the user paint it.
3. Each pass, for every cell, read the cell and its four neighbours and form both Laplacians.
4. Compute the reaction term u times v squared.
5. Update u and v with diffusion, reaction, feed and kill, scaled by the time step, and write to the other buffer.
6. Swap buffers; run several passes per frame.
7. Colour the result, usually from v or u through a gradient, or use it as a height or mask.

## Pitfalls and failure modes

The explicit update blows up if the time step times the diffusion rate is too large for the stencil; jsexp caps its step for this reason. Eight-bit textures lose the small differences the patterns depend on, so use float or half-float storage. Patterns need many steps to form, so seed generously or pre-run the simulation before showing it. Small changes to F or k can switch between dead (all u) and filled (all v) states; keep a list of known good pairs. Anisotropic or rectangular grids stretch the patterns.

## Performance notes

One pass reads five cells and does a few multiplies per cell, which suits a fragment or compute shader; the cost is the number of passes times the grid size. On the CPU a 128 by 128 grid with a few passes per frame is light for a demo. No timings were taken for this card.

## Test vectors

Worked by hand from the shader's equations with F = 0.037, k = 0.06 and time step 1. A cell with u = 1, v = 0 in a flat neighbourhood stays at (1, 0). A cell with u = 0.5, v = 0.25 in a flat neighbourhood (both Laplacians zero) becomes u = 0.48725, v = 0.257. A cell with u = 1, v = 0 whose four neighbours all hold v = 0.9 (and u = 1) gains v = 0.105 times 3.6 = 0.378 from diffusion alone.

## Alternatives

Physarum-style agents leave and follow trails for vein-like networks. Cellular automata with discrete rules are cheaper but blockier. Noise functions give stationary textures without any simulation, but cannot grow or respond to painting. Turing's original two-chemical model and other reaction terms (FitzHugh-Nagumo, Brusselator) produce related patterns with different equations.
