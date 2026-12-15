---
id: procedural.scatter-modifier-stack
title: Scattering objects with a stack of modifiers, relaxation and chunked instancing
summary: Build a list of placement transforms by running it through an ordered stack of modifiers (create points inside a shape, relax them apart, project, randomise, exclude), then split the list among items and draw each as chunked instances.
domain: procedural
tags:
  - scatter
  - foliage
  - poisson-disk
  - modifiers
  - instancing
  - seeded
  - discovered-via-blueprintbin
status: draft
diagram:
  file: scatter-modifier-stack.svg
  alt: 'Outline of Scattering objects with a stack of modifiers, relaxation and chunked instancing. Left: the 6 steps of the implementation sequence in order, from "Fix a global seed and give every random draw in the stack a generator derived from it" to "Apply projection, random rotation, scale and exclusion modifiers". Right: the implementation it describes: ProtonScatter modifier stack (HungryProton/scatter). Bottom: the main cost note.'
references:
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
    lines:
      - 74
      - 117
    sha256: 7b0b6b2239f2fe64061bc94ff9216d685d7e37c7077310807523cb49bbada096
    licence: MIT
    note: _process_transforms in create_inside_poisson.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
    lines:
      - 118
      - 172
    sha256: 2c7d09821ebbfd65129340ed7da9aad3526d7891da362d74b0117ee916cc12fa
    licence: MIT
    note: _get_starting_point in create_inside_poisson.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
    lines:
      - 175
      - 230
    sha256: 09a0495e2d44324bf9959a989a188bb27d24260cc85f67bef7b2a04d9ec8a7ad
    licence: MIT
    note: _is_valid in create_inside_poisson.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/modifiers/relax.gd
    lines:
      - 60
      - 117
    sha256: 308c4550929842178909e7ce2efb65dd26dd0976efa48836d56316856692f05d
    licence: MIT
    note: _process_transforms in relax.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/stack/modifier_stack.gd
    lines:
      - 20
      - 32
    sha256: e3ecaf6231bf76dc5cfa39f166a4703b31fc5553d1dbeafa87185d83daea9519
    licence: MIT
    note: start_update in modifier_stack.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/scatter.gd
    lines:
      - 26
      - 31
    sha256: 2e3c20d6e708e10f4f22af35be008c483974979a0d31d770390f6b72e2c6b387
    licence: MIT
    note: global_seed in scatter.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/scatter.gd
    lines:
      - 425
      - 451
    sha256: 6cb2c99e56541c98b48e9df95f0891c4670fc3d8d6818f1fee8414b5389f918b
    licence: MIT
    note: _update_multimeshes in scatter.gd
  - kind: code
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    path: addons/proton_scatter/src/scatter.gd
    lines:
      - 491
      - 534
    sha256: dbc190e11a7060af65defcee13bb2fdeff7632644c7f6baebec9b90378347e45
    licence: MIT
    note: transform_chunks in scatter.gd
implementations:
  - id: hungryproton-scatter
    variant: ProtonScatter modifier stack
    repo: HungryProton/scatter
    commit: 7198cc00078ebde61307578137c3f35223c6e438
    tech: GDScript / GLSL
    licence: MIT
    summary: One shared transform list passes through each modifier in order under a single seed; a Poisson modifier fills a 3D shape using a grid of radius over root two cells and a spawn list, a relax modifier pushes points away from their closest neighbour with a shrinking step, and the result is split between items by proportion and drawn as chunked instances.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
        lines:
          - 15
          - 45
        sha256: 3eb327130b719a1223ca24496f8a62a1184484f6951ff5f00875c0430524efee
        licence: MIT
        note: radius in create_inside_poisson.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
        lines:
          - 74
          - 117
        sha256: 7b0b6b2239f2fe64061bc94ff9216d685d7e37c7077310807523cb49bbada096
        licence: MIT
        note: _process_transforms in create_inside_poisson.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
        lines:
          - 118
          - 172
        sha256: 2c7d09821ebbfd65129340ed7da9aad3526d7891da362d74b0117ee916cc12fa
        licence: MIT
        note: _get_starting_point in create_inside_poisson.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/create_inside_poisson.gd
        lines:
          - 175
          - 230
        sha256: 09a0495e2d44324bf9959a989a188bb27d24260cc85f67bef7b2a04d9ec8a7ad
        licence: MIT
        note: _is_valid in create_inside_poisson.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/relax.gd
        lines:
          - 8
          - 21
        sha256: e0196d76c855c49da47a5e813ddcf400bc7d36185bf7c428c9cbe53e0c07f88f
        licence: MIT
        note: offset_step in relax.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/relax.gd
        lines:
          - 60
          - 117
        sha256: 308c4550929842178909e7ce2efb65dd26dd0976efa48836d56316856692f05d
        licence: MIT
        note: _process_transforms in relax.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/relax.gd
        lines:
          - 122
          - 161
        sha256: 4a886b6cb0f47337ca273cd08e330901907e87061057256789eb47f870fa884b
        licence: MIT
        note: compute_closest in relax.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/relax.gd
        lines:
          - 163
          - 193
        sha256: b0f568479a78d21a86b0c9e97e71b25672179fec7207b85254d73620c066ed5b
        licence: MIT
        note: retval in relax.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/compute_shaders/compute_relax.glsl
        lines:
          - 5
          - 35
        sha256: dd2cb86d9e1f2f1e5889e2da6d1067bd2bdda672b805a8d0cd3df47ba5a82669
        licence: MIT
        note: point_count in compute_relax.glsl
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/modifiers/compute_shaders/compute_relax.glsl
        lines:
          - 37
          - 54
        sha256: 233c6322c338874daf6226ea6ce0eee619aa5b14516774a12cf3696128d3e9df
        licence: MIT
        note: closest in compute_relax.glsl
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/stack/modifier_stack.gd
        lines:
          - 20
          - 32
        sha256: e3ecaf6231bf76dc5cfa39f166a4703b31fc5553d1dbeafa87185d83daea9519
        licence: MIT
        note: start_update in modifier_stack.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/scatter.gd
        lines:
          - 26
          - 31
        sha256: 2e3c20d6e708e10f4f22af35be008c483974979a0d31d770390f6b72e2c6b387
        licence: MIT
        note: global_seed in scatter.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/scatter.gd
        lines:
          - 425
          - 451
        sha256: 6cb2c99e56541c98b48e9df95f0891c4670fc3d8d6818f1fee8414b5389f918b
        licence: MIT
        note: _update_multimeshes in scatter.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/scatter.gd
        lines:
          - 491
          - 534
        sha256: dbc190e11a7060af65defcee13bb2fdeff7632644c7f6baebec9b90378347e45
        licence: MIT
        note: transform_chunks in scatter.gd
      - kind: code
        repo: HungryProton/scatter
        commit: 7198cc00078ebde61307578137c3f35223c6e438
        path: addons/proton_scatter/src/scatter.gd
        lines:
          - 736
          - 767
        sha256: a665a31e86273ed4f6bd03eb1c6b6095cba8af7e7a2a65d0817fb22a67b034e3
        licence: MIT
        note: _on_transforms_ready in scatter.gd
related:
  - procedural.poisson-disk-sampling
  - vegetation.grass-blade-fields
  - rendering.octahedral-impostors
  - procedural.rule-based-autotiling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The terrain and its height data. Scattering reads it to place objects and does not change it."
  - "The objects' own assets and LODs. The stack only decides where instances go."
---

## Inputs and assumptions

A domain: a shape that can say whether a point is inside it and report its bounding box. A global integer seed. A list of items to place, each with a mesh and a proportion. An ordered list of modifiers, each a function from a list of transforms to a list of transforms.

## Reference mechanism

The scatter node owns an empty transform list and runs it through the modifier stack in order. Every modifier gets the list, the domain and the same global seed, and edits the list in place; changing the seed or any setting rebuilds the whole stack, and the same seed with the same settings gives the same result. The first modifier usually creates the points. The Poisson one makes a background grid whose cell side is the radius divided by the square root of two, so a cell can hold at most one point. It seeds the process with a start point that is inside the domain, then repeatedly picks a random spawn point from a list, tries up to a fixed number of candidates at a random direction and a distance between one and two radii, and accepts a candidate only if it is inside the domain and no point in the surrounding two cells on each side is closer than the radius. An accepted point joins both the result and the spawn list; a spawn point that fails all its tries is dropped. A restrict-height option flattens the sampling to a plane. The list is shuffled with the seed at the end so that taking a prefix of it later gives an even spread. A relax modifier then nudges points apart: for a number of iterations each point moves a fixed step away from its closest neighbour (optionally ignoring height), and the step is multiplied by a factor after each iteration so the movement settles. Later modifiers can project onto surfaces, randomise rotation and scale or remove points inside exclusion shapes. When the stack is done, each item receives a share of the list equal to its proportion over the total, rounded, with the last item clipped so it never reads past the end. Each item's transform is applied to its slice and written into multimesh instances. For large areas the slice can be sorted into a grid of chunks by the position inside the bounding box, and a separate multimesh is created for each non-empty chunk centred on its own points so distance fading and culling work per chunk.

## Data contract

Modifier: process(list, domain, seed) -> list. Poisson parameters: radius, tries per spawn point, restrict-height flag. Relax parameters: iterations, first step, step multiplier. Item: { mesh, proportion }. Share for item i = round(proportion_i / total * count). Chunk index = floor((p - boxMin) / boxSize * splits) per axis.

## Implementation sequence

1. Fix a global seed and give every random draw in the stack a generator derived from it.
2. Start with an empty transform list and run the modifiers in order.
3. Create points with a Poisson-disk sampler in the domain using a cell grid sized radius / sqrt(2).
4. Shuffle the list with the seed.
5. Relax: repeat a few times, moving each point away from its closest neighbour by a step that shrinks every pass.
6. Apply projection, random rotation, scale and exclusion modifiers.
7. Split the list between items by proportion and write the instance transforms.
8. For large areas bucket the instances into chunks so each draw has a tight bounding box.

## Pitfalls and failure modes

The sampler's start point must be inside the domain or it never produces a valid candidate; for domains with islands one start point is not enough. Checking only the cell of the candidate instead of the neighbouring two cells accepts points that are too close. Relaxing without shrinking the step makes points jitter forever. A closest-point search over every pair is quadratic, so large lists need a compute shader or a grid. Instance chunks centred on the whole bounding box break distance fading. Rounding each share can leave the last item short or one over the end, so clip it.

## Performance notes

Poisson sampling is linear in the number of points with a constant number of grid cells per test. Relaxation by brute force is quadratic per iteration, which is why the project offers a GPU path. Chunking trades more draw calls for better culling. No measurements were taken for this card.

## Test vectors

Cell size for radius 2: 2 / 1.4142 = 1.414. A candidate at distance 1.9 from an existing point with radius 2 is rejected; at 2.1 it is accepted. Three items with proportions 1, 2, 1 and 100 transforms receive 25, 50 and 25. Chunk index for a point at (0.6, 0, 0.1) of a box of size (1, 1, 1) at the origin with splits (2, 1, 2) is (1, 0, 0).

## Alternatives

A plain random scatter is cheaper but clumps and leaves holes. A blue-noise texture lookup gives similar spacing with no per-point search. Density maps painted by an artist give control over where things grow. Wave-function collapse places tile-based content with neighbour rules where scatter only controls density.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: HungryProton/scatter (MIT), read at the pinned commits above. This card is the registry's own description of that code.
