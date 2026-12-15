---
id: water.heightfield-water-ripples
title: Height-field water ripples
summary: Store the water surface as a grid of heights and update each cell from its four neighbours and its own previous height, the discrete wave equation, so splashes spread as rings, bounce off edges and fade.
domain: water
tags:
  - wave-equation
  - height-field
  - ripples
  - gpgpu
  - interactive-water
status: draft
diagram:
  file: heightfield-water-ripples.svg
  alt: "Left top, a side view of a row of water columns. One column is highlighted with its current height, its height one step earlier drawn dashed, and its two neighbours. Left bottom, the five-point stencil on the grid: the new height of the centre cell is half the sum of its four neighbours minus its own previous height, then multiplied by a damping factor just under 1. A ring of raised and lowered cells spreads out from a drop. Right, the steps three.js runs each frame on the GPU, ping-ponging two textures."
demo:
  id: hfwater
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_water.html
    lines:
      - 762
      - 785
    sha256: 91a5e8c628a24175fc50f6c6d82e407bf6b72f92127fa5fe7829ae9bca64144d
    licence: MIT
    note: The heightmap update shader - read this cell's height now (x) and one step ago (y) and its four neighbours, new height = (sum of neighbours x 0.5 - previous) x viscosity, subtract a cosine-shaped dent under the pointer, then shift x into y and write the new height into x.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_water.html
    lines:
      - 349
      - 363
    sha256: 8158ff66489c61e4475a452cc4d715a9e3f7f1d656f9ebd59fd38596db720693
    licence: MIT
    note: Set-up - a GPUComputationRenderer of WIDTH x WIDTH texels with one variable, the heightmap, that depends on itself; defaults are pointer size 0.2, viscosity 0.93 and dent depth 0.01.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_water.html
    lines:
      - 794
      - 799
    sha256: b3beef4bc0683a8c04f16ad894cf922a89fec48e1fba9bb9dbec9b8bad012ce3
    licence: MIT
    note: Normal from the heightmap - central differences of the left and right, and down and up, neighbours scaled by cells per world unit, with 1 as the up component.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: examples/webgl_gpgpu_water.html
    lines:
      - 804
      - 806
    sha256: 42519d58ea91c0851ce5a3371550cadcadfef5114ef4667cb21ca50dba340e28
    licence: MIT
    note: Vertex displacement - each vertex of the flat water mesh is lifted by the height read from the texture at its UV.
  - kind: doc
    title: Matthias Muller-Fischer, Fast Water Simulation for Games Using Height Fields (GDC 2008 slides)
    url: https://media.gdcvault.com/gdc08/slides/S6509i1.pdf
  - kind: doc
    title: Nuttapong Chentanez and Matthias Muller, Real-time Simulation of Large Bodies of Water with Small Scale Details (SCA 2010)
    url: https://matthias-research.github.io/pages/publications/hfFluid.pdf
related:
  - water.gerstner-waves
  - water.fft-ocean
  - physics.wave-probe-buoyancy
  - water.caustics-and-depth-fog
  - physics.stable-fluids
  - physics.semi-implicit-euler
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Ponds, puddles and pools that react to the player need waves that start where something touches the water, spread out, reflect off the sides and die away. Painted-on wave functions cannot do that. A height field can: the water surface is stored as one height per grid cell (so no overhangs or breaking waves), and every step each cell's height is pushed towards the average of its neighbours. That is the 2D wave equation, solved on a grid. Inputs: grid size, cell size, a damping factor, and the disturbances (drops, bodies pushing down). The method assumes the water only moves up and down; it does not carry floating objects sideways or flow downhill.

## Reference mechanism

Muller-Fischer's GDC 2008 talk opens with the whole method in a few lines: keep a height u and a vertical speed v per cell; each step add to v the difference between the average of the four neighbours and u, damp v slightly, add v to u; copy the edge value outwards at the border, which reflects waves. He then derives it as the wave equation with the curvature (the sum of the four neighbours minus four times the centre, over the cell size squared) as the force, and notes the stability limit: information moves at most one cell per step, so the wave speed must stay below cell size over time step (the CFL condition).

The three.js GPGPU water example runs the same physics on the GPU in a fragment shader, written in the form that stores the previous height instead of a velocity. Each texel keeps the height now in its red channel and the height one step ago in green. The update reads the four neighbours and sets the new height to half their sum minus the old height, multiplied by a "viscosity" just under 1 (0.93 by default, adjustable from 0.9 to 0.999). Substituting shows this is the standard second-order update new = 2u - old + r (neighbours - 4u) with r = 0.5, which is the largest stable value of r in 2D, so the example runs at the fastest wave speed the grid allows. The pointer pushes the surface down with a smooth cosine bump of a chosen radius and depth. The shader then moves the current height into the "previous" channel and writes the new one. GPUComputationRenderer keeps two render targets for the variable and swaps them every step. When drawing, the water mesh's vertex shader lifts each vertex by the texel's height and builds the normal from the height differences of the left-right and down-up neighbours.

## Data contract

A W x H texture or array with two floats per cell: height now, height one step ago (or height and vertical velocity). Constants: damping (0.9 to 0.999 per step), the coupling r (0.5 in the three.js form; at most 0.5 for stability in 2D), cell size in world units. Disturbances: centre, radius, depth per step. Output: the height texture for vertex displacement and normals, and optionally height read-backs at a few points for floating objects (the example reads the water level under each floating duck with a tiny extra shader).

## Implementation sequence

1. Allocate two height grids (or one two-channel texture pair to ping-pong) and clear them to the rest level, 0.
2. Each step, for every cell: new = (N + S + E + W) / 2 - previous, then new x damping.
3. Apply disturbances: subtract a smooth bump where something enters the water.
4. Store: previous = current, current = new; swap buffers.
5. Boundaries: clamp reads at the edge (reflecting), or add absorbing ghost cells for open water (the GDC slides give an update rule for this).
6. Render: displace a grid mesh by the height; normals from central differences; shade with reflection and refraction.
7. Optionally run several steps per frame for faster waves, keeping r fixed.

## Pitfalls and failure modes

Pushing r above 0.5 in 2D makes the shortest waves grow without limit: in a test, a 1e-6 checkerboard grew to about 8e47 in 200 steps with r = 0.55. At exactly 0.5 the checkerboard pattern is not damped at all (it grew slowly, to 2.8e-5 in 200 steps), so keep the damping factor below 1. The three.js style damping multiplies the whole new height, which pulls everything towards 0: keep the rest level at 0 and store the real water level separately, or the mean level drifts (a single drop with damping 0.93 changed the grid's total height from 1 to -0.62 within ten steps). Wave speed is tied to the grid and the step rate, so a variable frame rate changes how fast ripples travel; step at a fixed rate. Clamped edges reflect everything, which looks wrong for open water. The method cannot carry objects sideways or make water flow downhill; the SCA 2010 paper uses the shallow water equations for that.

## Performance notes

One pass per step with five texture reads per cell, so a 128 x 128 grid (the example's default) is trivial on any GPU, and the same loop on the CPU is cheap up to a few hundred thousand cells. The JavaScript demo on this card simulates 72 x 44 cells for 300 steps in about 20 ms in Node.js on a server CPU. No GPU timings were taken.

## Test vectors

JavaScript, run on 15 Dec 2026, with the three.js update and clamped edges on a 64 x 64 grid, starting with height 1 (now and previous) in the centre cell. With damping 1: after 10 steps the total height is still 1.0 and the largest height is 0.2461; after 30 steps the largest is 0.1445 and the cell 10 to the right of the centre reads 0.0456. With damping 0.93, after 10 steps the largest is 0.1191 and the total is -0.6221. Stability with a 1e-6 checkerboard on 32 x 32, 200 steps of the general update: r = 0.5 reaches 2.83e-5, r = 0.55 reaches 8.05e47.

## Alternatives

Gerstner or FFT ocean waves: large-scale, procedural, cheap, but they do not react to objects (see those cards). Shallow water equations on a height field with horizontal velocity: water flows, fills basins and carries debris (Chentanez and Muller, SCA 2010). The "pipe" model used in terrain erosion. Wave particles, which carry wavefronts on particles over a coarse surface. Full 3D fluid (SPH or grid) for splashes and breaking waves, at far higher cost. Cheap decal ripples: animated normal-map rings spawned at impacts, which do not interact or reflect.
