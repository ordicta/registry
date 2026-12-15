---
id: physics.falling-sand-cellular-automaton
title: Falling-sand cellular automaton
summary: Simulate sand, water and other materials as a grid of cells that each follow a few local rules (fall, slide diagonally, spread sideways, sink through lighter fluids), updated in place with a per-cell clock so nothing moves twice a step.
domain: physics
tags:
  - cellular-automaton
  - falling-sand
  - particles
  - grid-simulation
  - destruction
status: draft
diagram:
  file: falling-sand-cellular-automaton.svg
  alt: "Left, a small grid showing one sand cell and its neighbours: arrows show it trying straight down first, then one random diagonal, then swapping places with water below. Beside it, a water cell with the same first two moves plus sideways moves of one or two cells. Below, notes explain that each written cell is stamped with the next clock value so it is skipped if reached again in the same step, and that the grid is updated in place, column by column. Right, the steps Sandspiel follows."
demo:
  id: fallsand
  animated: true
references:
  - kind: code
    repo: MaxBittker/sandspiel
    commit: 9936e06b07a583aedfba9589c0cead2917f405fb
    path: crate/src/lib.rs
    lines:
      - 180
      - 231
    sha256: 1e379021bf917b6ae8df04a105784aa847b42bcce057791d66ada64eefb2c0d0
    licence: MIT
    note: One step - apply wind to every cell, advance the generation counter, then update every cell in place, column by column, with the column order taken from the counter's parity; the counter is advanced again at the end of the step.
  - kind: code
    repo: MaxBittker/sandspiel
    commit: 9936e06b07a583aedfba9589c0cead2917f405fb
    path: crate/src/lib.rs
    lines:
      - 94
      - 108
    sha256: 45a053b7c720410b9686c767f0d1657049d3d56aa308c3dad52a3c3ec8fdd31b
    licence: MIT
    note: Writing a neighbour - offsets are limited to two cells, writes outside the grid are dropped, and every written cell is stamped with the generation plus one.
  - kind: code
    repo: MaxBittker/sandspiel
    commit: 9936e06b07a583aedfba9589c0cead2917f405fb
    path: crate/src/lib.rs
    lines:
      - 433
      - 439
    sha256: beb6c2741937ba70e2ab3863cbff5faa6f4a08df9b4271c9c6fd5e624ea6351f
    licence: MIT
    note: A cell whose stamp is one ahead of the generation has already been moved this step and is skipped, so a grain falling into an unscanned row is not updated again.
  - kind: code
    repo: MaxBittker/sandspiel
    commit: 9936e06b07a583aedfba9589c0cead2917f405fb
    path: crate/src/species.rs
    lines:
      - 69
      - 89
    sha256: 9b14f44b17fc8d68539dc8ae64b570e1f7ccd99cc22b56af3279007627220ca9
    licence: MIT
    note: Sand - move into an empty cell below, else into one randomly chosen lower diagonal, else swap with water, gas, oil or acid below so it sinks through liquids, else stay.
  - kind: code
    repo: MaxBittker/sandspiel
    commit: 9936e06b07a583aedfba9589c0cead2917f405fb
    path: crate/src/species.rs
    lines:
      - 167
      - 227
    sha256: d2bd2bddfca08ca79d06f211bd095da503911b967f0cdf43476fd53d6da70b6b
    licence: MIT
    note: Water - fall down or diagonally (passing through oil), otherwise move sideways by two cells if both are free or by one; each cell keeps a preferred direction in a spare byte and passes it on to nearby water, so whole bodies flow the same way.
  - kind: doc
    title: Max Bittker, Making Sandspiel
    url: https://maxbittker.com/making-sandspiel/
  - kind: doc
    title: Petri Purho, Exploring the Tech and Design of Noita (GDC 2019)
    url: https://www.gdcvault.com/play/1025695/Exploring-the-Tech-and-Design
related:
  - procedural.cellular-automata-caves
  - physics.sph-particle-fluid
  - physics.stable-fluids
  - terrain.blast-carved-destructible-ground
  - procedural.pcg-random
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Falling-sand games treat the world as a grid of cells, each holding one material: empty, sand, water, stone, fire, smoke and so on. There is no physics solver. Instead each material has a small rule that looks only at nearby cells, much like Conway's Game of Life, but with cells that move. Sand falls and piles into slopes, water falls and then spreads out flat, gas rises. Together these simple rules produce heaps, flowing rivers and collapsing tunnels, and the approach scales to whole destructible worlds (Noita simulates every pixel this way). Inputs: a width x height grid of cells with a material id and a few spare bytes, and a random number generator. Assumptions: gravity points one way along the grid, and one step is one frame or a fixed fraction of one.

## Reference mechanism

Sandspiel stores each cell as four bytes: the material, two spare bytes the rules use freely, and a clock byte. A step first lets a separate wind field push cells, then increments a generation counter and walks the grid column by column, updating each cell in place. The column order comes from the parity of the generation counter, which is meant to alternate left-to-right and right-to-left walks. As written, the counter also advances once more at the end of each step, so it moves by two per step and its parity, and therefore the walk order, stays the same from step to step. What keeps piles symmetric in practice is that each rule picks its sideways direction at random.

Updating in place has a trap: a grain moved down into a row that has not been visited yet would be updated again in the same step and fall the full height of the screen at once. Sandspiel prevents this with the clock byte. Every write through its neighbour helper stamps the written cell with generation plus one, and the update skips any cell whose stamp is exactly one ahead of the current generation. The helper also limits offsets to two cells and treats anything outside the grid as wall.

Sand follows three tries. If the cell below is empty, move there. Otherwise pick a random side and, if the cell below on that side is empty, move there. Otherwise, if the cell below is a liquid or gas, swap places so the sand sinks through it. If none applies, stay. Water uses the same downward and diagonal tries, and can also pass through oil because it is heavier. When it cannot fall, it moves sideways: two cells if both are empty, otherwise one. Each water cell keeps a preferred direction in a spare byte and copies it to a random neighbouring water cell, so a body of water tends to agree on one direction and spreads smoothly instead of jittering.

## Data contract

Cell: material id plus spare state bytes plus a clock byte (Sandspiel: 4 bytes). Grid: width x height cells, row-major. Step input: the grid and a random stream. Output: the same grid, updated in place. Guarantees: each cell is moved at most once per step; cells only read and write neighbours within two cells; out-of-bounds reads return wall and out-of-bounds writes are ignored. Material is conserved by swaps and moves, except where a rule deliberately turns one material into another (fire burning wood, for example).

## Implementation sequence

1. Store the grid as a flat array of small structs and keep a generation counter that wraps at 256.
2. Per step, increment the generation once, choose the column order (alternating it each step is the usual way to avoid bias) and visit every cell.
3. Skip cells already stamped for this step.
4. Dispatch on material and run its rule using get(dx, dy) and set(dx, dy, cell) helpers that stamp writes.
5. Sand-like: down, random diagonal down, swap with lighter fluids. Liquid-like: the same, then sideways. Gas: the same rules mirrored upwards.
6. Render the grid as an image, one texel per cell, using a spare byte for colour variation.

## Pitfalls and failure modes

Scanning top to bottom while gravity points down lets a grain fall many cells in one step unless writes are stamped (or the scan runs bottom-up). A fixed visiting order plus a fixed preferred side makes everything lean one way; alternate the order, randomise the side, or both. If you copy Sandspiel's parity test, check that your counter really changes parity each step. Liquids that pick a new random direction every step jitter in place; a remembered direction fixes that. Sideways moves of one cell per step make wide pools take a long time to settle, which is why Sandspiel allows two. Swapping sand with water must move the water up into the sand's old cell, or material is lost. Large worlds cannot afford to update every cell. In the GDC 2019 talk on Noita, Petri Purho describes splitting the world into chunks, updating only the dirty area of each chunk, and running chunks on several threads in a checkerboard pattern so neighbouring chunks never update at the same time. With an 8-bit clock, the comparison relies on wrapping arithmetic.

## Performance notes

Cost is linear in the number of cells visited, with a handful of neighbour reads per cell. Sandspiel runs the rules in Rust compiled to WebAssembly and draws the grid as a texture. Most cells in a settled world are empty or at rest, so skipping inactive regions (dirty rectangles per chunk) gives the largest savings. No timings were taken for this card.

## Test vectors

Traced from the sand rule. A single sand cell at (5, 0) above an empty column of height 4 falls one cell per step and rests at (5, 3) after three steps, because each move stamps it and it is not visited again that step. A sand cell directly above a water cell swaps with it: sand ends below, water above. A sand cell resting on stone with both lower diagonals filled stays where it is.

## Alternatives

Particle-based fluids (smoothed particle hydrodynamics) give real pressure and splashes at higher cost. Grid fluid solvers (stable fluids) model smoke and velocity fields rather than discrete grains. Running each rule on the GPU needs a different update scheme, often the Margolus neighbourhood, which processes non-overlapping 2 x 2 blocks so cells never conflict. Rigid debris can be simulated with a rigid-body physics engine and drawn back into the grid, which the Noita talk describes for falling chunks of the world.
