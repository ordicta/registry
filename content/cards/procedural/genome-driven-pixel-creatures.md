---
id: procedural.genome-driven-pixel-creatures
title: "Genome-driven pixel creatures: gene schema, lockable mutation, ellipsoid raster"
summary: A creature is a vector of named genes plus four stream seeds. Family priors sample it, a deterministic builder turns it into bones and ellipsoids, and a small software rasteriser draws pixel art. Mutation is seeded, lockable and repeatable.
domain: procedural
tags:
  - procedural
  - creatures
  - genetics
  - mutation
  - pixel-art
  - skeleton
  - rasteriser
  - sprites
  - discovered-via-blueprintbin
status: draft
diagram:
  file: genome-driven-pixel-creatures.svg
  alt: 'Outline of Genome-driven pixel creatures: gene schema, lockable mutation, ellipsoid raster. Left: the 6 steps of the implementation sequence in order, from "Declare the schema once" to "Render by reducing each primitive to a 2D test with a depth buffer, then quantise shading and add outlines". Right: the implementation it describes: Gene schema, lockable seeded mutation, bone rig, ellipsoid raster (idlerunner00/procedural-pixel-creatures). Bottom: the main cost note.'
references:
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
    lines:
      - 48
      - 101
    sha256: a71791782f9031fa3beeb78c36838d7d861307f10a4b98a37e87636284c57cd3
    licence: MIT
    note: CreateSchema in QuadrupedFamily.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
    lines:
      - 243
      - 298
    sha256: 95879d63c2751eec73a043bfbe23f7e6c4b8223f9cb264c57e0eb963b82d60c5
    licence: MIT
    note: SampleAnatomy in QuadrupedFamily.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
    lines:
      - 393
      - 451
    sha256: 3603a88956b0b5a2d878dafcd652923d128aab629d0dbe07caeb8dd3e34f728f
    licence: MIT
    note: BuildAnatomy in QuadrupedFamily.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
    lines:
      - 574
      - 630
    sha256: 014ccc164ae75b8b1c85f63332ad19ffba8b7e502a41afdc15cc34644ed1598d
    licence: MIT
    note: LegSpec in QuadrupedFamily.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
    lines:
      - 27
      - 64
    sha256: 73b8d48602d3baf09172d563b18dc31317c9910e2e413dcf445e9196115a25af
    licence: MIT
    note: IsStreamTouched in GenomeOps.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
    lines:
      - 92
      - 125
    sha256: 5f4b33c80077904ff8887c98a3a0c12d40a204521eb96293501334e2ab088db3
    licence: MIT
    note: Mutate in GenomeOps.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
    lines:
      - 127
      - 166
    sha256: 4d3cecb399d053519f76ce0a4ddcd589a3ada510ec9518e60635895fdd33a725
    licence: MIT
    note: MutateValue in GenomeOps.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Anatomy/Skeleton.cs
    lines:
      - 3
      - 40
    sha256: f5f4bc8ad6d8be51d710531c906d26e9cb7a695be64a284557b19493282dbde2
    licence: MIT
    note: Skeleton in Skeleton.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Anatomy/Skeleton.cs
    lines:
      - 81
      - 124
    sha256: 2886b49ca8298ee83cd303caca131b9bc1c01a6dde7dd5015b64afcb1e73add1
    licence: MIT
    note: Solve in Skeleton.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
    lines:
      - 147
      - 200
    sha256: d1f9faab5a3e12fb1e22468cf76f0a17c9d951ae63daf1f0d44a740605e8f7e9
    licence: MIT
    note: Render in CreatureRenderer.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
    lines:
      - 274
      - 329
    sha256: 6c31869523423846a089925a86346d1e311a36255baf5fed14c2a81b8145b56e
    licence: MIT
    note: PreparePrimitives in CreatureRenderer.cs
  - kind: code
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
    lines:
      - 331
      - 360
    sha256: 8d0176c9765132a9f04ecae445d450a5b86899f0a557a935d3ebcee718a20334
    licence: MIT
    note: PrepareEllipsoid in CreatureRenderer.cs
implementations:
  - id: idlerunner00-procedural-pixel-creatures
    variant: Gene schema, lockable seeded mutation, bone rig, ellipsoid raster
    repo: idlerunner00/procedural-pixel-creatures
    commit: a2207c4bd6f1be51d426684cf58f11668def7579
    tech: C#
    licence: MIT
    summary: Each creature family declares a schema of grouped genes in four streams (anatomy, colour, pattern, motion). A builder maps genes to proportions, bones and primitives and repairs impossible bodies with a note. Mutation draws the same random numbers for every gene so locks cannot shift the rest. A software rasteriser draws the primitives into a low-resolution frame in staged passes.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 48
          - 101
        sha256: a71791782f9031fa3beeb78c36838d7d861307f10a4b98a37e87636284c57cd3
        licence: MIT
        note: CreateSchema in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 140
          - 154
        sha256: 3e7bb54d549b8047f008d0721a8c54fd063e8bbbce631cd81457cb9a9caa78e7
        licence: MIT
        note: Horns in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 243
          - 298
        sha256: 95879d63c2751eec73a043bfbe23f7e6c4b8223f9cb264c57e0eb963b82d60c5
        licence: MIT
        note: SampleAnatomy in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 393
          - 451
        sha256: 3603a88956b0b5a2d878dafcd652923d128aab629d0dbe07caeb8dd3e34f728f
        licence: MIT
        note: BuildAnatomy in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 509
          - 543
        sha256: 8583acdfa81bded653f7996a0451314c33aa1e6c155ad148b6d85d9f85a6a521
        licence: MIT
        note: HornSpec in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 574
          - 630
        sha256: 014ccc164ae75b8b1c85f63332ad19ffba8b7e502a41afdc15cc34644ed1598d
        licence: MIT
        note: LegSpec in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Families/QuadrupedFamily.cs
        lines:
          - 635
          - 648
        sha256: 55d3ca2228130abdf2d4106a25c738b38682d4bbc124b19d65a137cd4aba5a23
        licence: MIT
        note: Limbs in QuadrupedFamily.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
        lines:
          - 27
          - 64
        sha256: 73b8d48602d3baf09172d563b18dc31317c9910e2e413dcf445e9196115a25af
        licence: MIT
        note: IsStreamTouched in GenomeOps.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
        lines:
          - 92
          - 125
        sha256: 5f4b33c80077904ff8887c98a3a0c12d40a204521eb96293501334e2ab088db3
        licence: MIT
        note: Mutate in GenomeOps.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Genetics/GenomeOps.cs
        lines:
          - 127
          - 166
        sha256: 4d3cecb399d053519f76ce0a4ddcd589a3ada510ec9518e60635895fdd33a725
        licence: MIT
        note: MutateValue in GenomeOps.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Anatomy/Skeleton.cs
        lines:
          - 3
          - 40
        sha256: f5f4bc8ad6d8be51d710531c906d26e9cb7a695be64a284557b19493282dbde2
        licence: MIT
        note: Skeleton in Skeleton.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Anatomy/Skeleton.cs
        lines:
          - 81
          - 124
        sha256: 2886b49ca8298ee83cd303caca131b9bc1c01a6dde7dd5015b64afcb1e73add1
        licence: MIT
        note: Solve in Skeleton.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 98
          - 143
        sha256: accec0498e13eb86d9fa6a29a9e9a8de23f58610ebbab3bdf5befaa6ed95fa8e
        licence: MIT
        note: Profile in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 147
          - 200
        sha256: d1f9faab5a3e12fb1e22468cf76f0a17c9d951ae63daf1f0d44a740605e8f7e9
        licence: MIT
        note: Render in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 259
          - 271
        sha256: f307c677364de66757ca592ea7c2e314430a296d14c4aa7def5904f59b8f1be5
        licence: MIT
        note: PrepareBones in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 274
          - 329
        sha256: 6c31869523423846a089925a86346d1e311a36255baf5fed14c2a81b8145b56e
        licence: MIT
        note: PreparePrimitives in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 331
          - 360
        sha256: 8d0176c9765132a9f04ecae445d450a5b86899f0a557a935d3ebcee718a20334
        licence: MIT
        note: PrepareEllipsoid in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 414
          - 440
        sha256: 1d8b4285f1a6d02a36169190ffad6ad42f341b627c15b3b4be6cd3dc51deb472
        licence: MIT
        note: Sd2D in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 487
          - 510
        sha256: b9a606020b188f90284085b29007fe9b192139322e0dfc181b29ccaff8c2fbdc
        licence: MIT
        note: Front in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 669
          - 697
        sha256: 9a75f3c87c8ba70fc781d0f4c7a388d842e695cb96ee4990969b952df8fbd839
        licence: MIT
        note: RasterGroups in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 711
          - 748
        sha256: 19814a7911850fe0e24a0d237845de821ea8ae34afbf56faa7e242144383d5be
        licence: MIT
        note: PixelsTested in CreatureRenderer.cs
      - kind: code
        repo: idlerunner00/procedural-pixel-creatures
        commit: a2207c4bd6f1be51d426684cf58f11668def7579
        path: addons/procedural_creatures/Core/Rendering/CreatureRenderer.cs
        lines:
          - 1322
          - 1335
        sha256: 137b63f1c398c16bc4126aa03a5df3483d796141942518a382ee6f655316eb33
        licence: MIT
        note: Compose in CreatureRenderer.cs
related:
  - procedural.pcg-random
  - procedural.name-generation
  - animation.procedural-leg-stepping
  - animation.linear-blend-skinning
  - audio.procedural-creature-calls
  - tooling.pixel-perfect-strokes
  - rendering.toon-shading-outlines
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A creature family (for example four-legged land animals) that supplies a gene schema, a set of archetypes with numeric priors (canine, bovine and so on) and a builder. A random generator that can be seeded from a combination of numbers. A target frame size in pixels, a view (elevation, yaw), a light direction and a palette.

## Reference mechanism

Schema. A schema is an ordered list of genes grouped for a user interface. Each gene has a stable id such as legs.length, a group, one of four streams (anatomy, colour, pattern, motion), a kind (float, integer, choice, boolean), its range, a default, a step to snap to, a mutation sigma and an inheritance mode (circular for values that wrap, like hue). The four-legged family declares about forty anatomy genes: body size, mass, torso length, chest, belly and hump, neck, head and snout, eyes, ears, horns, legs, tail and back, plus shared colour, pattern and motion genes. A genome is the schema, one seed per stream, the value vector and a lineage record (how it was made, generation number, parents, strength).

Sampling. Rerolling a creature starts from an archetype prior: a table of centre values per float gene and weighted option lists for each choice gene (a bovine prior favours curved horns, hoofed stance and a tufted tail). Each float is drawn near its prior with a small spread (0.12 of the range, 0.14 for overall size) and each choice is a weighted pick, so a roll is recognisably a cow or a wolf without being a copy.

Building. A deterministic builder turns genes into measurements in pixels. Overall size sets a base length from 11 to 40 pixels, and torso length, mass and chest bias scale from it. Leg length sets the hip height. Impossible bodies are repaired and the repair is recorded as a readable note: if the hips would be too low for the belly to clear the ground, hip height is raised to the minimum and the note says by how much. The builder creates bones (a parent always comes earlier in the list), then primitives attached to bones: ellipsoids for rump, chest, belly, head, and rounded cones for neck, tail and limbs, with blend radii inside a group so parts merge smoothly. Legs follow a stance gene (flat-footed, toe-walking or hoofed) that changes how the leg's length is split between upper, lower and foot, and each leg gets a gait phase (0, 0.5, 0.25 and 0.75 for a lateral-sequence walk).

Mutating. Mutation is a pure function of the parent, a seed and a settings object, and it seeds its generator from the seed combined with the parent's content hash. For every gene it first draws three numbers, a uniform, a gaussian and another uniform, and only then checks whether the gene's stream is switched off or the gene or its group is locked. Drawing first means locking a gene never shifts the random numbers the other genes see, so the same seed gives the same child for the unlocked genes whatever is locked. A float moves by gaussian times sigma times strength times range; a circular float (hue) wraps and now and then jumps; an integer steps by one with a probability; a choice switches to a different option with a probability, picking uniformly from the others; a boolean flips with a probability. Colour genes mutate faster by a boost factor. Each stream's seed, which drives details such as feather or fur noise, is rerolled with its own chance (the anatomy seed rarely, the colour seed never, pattern and motion seeds more often), and only if the stream is allowed and has no locked gene. The child's lineage records the parent and generation plus one.

Posing. A skeleton solve walks the bones in order. Each bone has a rest rotation and offset and the pose adds a local rotation, offset and scale; the world transform is the parent's world transform times the bone's local one. A bone can instead be overridden with a world transform, which is how foot placement or look-at solutions plug in.

Rasterising. The renderer works on a low-resolution frame in stages: clear, prepare, raster, cleanup, stylise, shade cleanup, compose, features and shadow. Preparation moves bones to view space with an orthographic camera (elevation and yaw), then reduces each primitive to a 2D test. For an ellipsoid it builds the matrix that maps the unit sphere to the ellipsoid, inverts it, forms the quadratic form and eliminates the depth axis by subtracting the cross terms divided by the depth term, which leaves a 2D ellipse to test pixels against; primitives with non-finite or degenerate matrices are dropped and counted. Primitives are bucketed by group. Each pixel keeps the nearest depth, primitive id, group, flags and normal, so overlapping parts are correct. Cleanup removes stray pixels from the silhouette, stylise quantises lighting into a few shade levels, and compose maps levels to palette colours with outlines, eyes and other features added last. If any primitive falls outside the frame, the renderer reports how many pixels overflow on each side so the caller can choose a bigger frame.

## Data contract

Gene = { id, group, stream, kind, min, max, default, step, sigma, inheritance }. Genome = { schema, seeds[4], values[], lineage }. Mutate(parent, settings, seed, locks) = Genome, rng = seeded(combine(seed, parent.contentHash)); per gene: draw (u1, gauss, u2), then skip if the stream is off or the gene is locked. Float: v + gauss * sigma * strength * range. Choice: if u1 < sigma * strength * 1.5, pick uniformly among the other options using u2. Stream seed reroll chance by stream (anatomy, colour, pattern, motion) = (0.10, 0, 0.35, 0.50) * strength. Build(genome) returns bones, primitives, repair notes. Render(anatomy, palette, pose, view, frame) returns pixels plus stats (primitives drawn, rejected, overflow per side).

## Implementation sequence

1. Declare the schema once: a gene per tweakable quantity, with range, step, sigma and a stream.
2. Write priors for each archetype and sample genomes near them.
3. Write the builder as a pure function from genes to bones and primitives, repairing impossible bodies and recording why.
4. Mutate with a seed derived from the parent's content hash, drawing every gene's random numbers before any lock check.
5. Keep bones ordered so the pose solve is one forward pass.
6. Render by reducing each primitive to a 2D test with a depth buffer, then quantise shading and add outlines.
7. Report overflow and rejected primitives instead of silently clipping.

## Pitfalls and failure modes

If random numbers are drawn only for unlocked genes, locking one gene changes every later gene's mutation, so a user's lock appears to reshuffle the creature. Mutations that ignore the range or step produce unreadable or out-of-range proportions. Genes that interact (leg length against belly radius) need a repair step, and the repair must be visible or the genome does not match the creature. Orthographic ellipsoid rasterising with floats near the edge pixel centre can flicker between frames if the sampling point is not fixed. Without a content hash in the seed, two different parents given the same seed produce correlated children. Giving every family its own schema avoids one huge gene list but means a clone-and-edit of a creature across families needs a mapping.

## Performance notes

Building a creature and rasterising it are small: tens of primitives into a frame of a few thousand pixels, with a per-stage profile available. No timings were measured for this card.

## Test vectors

Base length = 11 + 29 * size^1.05, so size 0 gives 11 px, size 0.5 gives 25.0 px and size 1 gives 40 px. At size 0.5, torso length 0.5, mass 0.5 and chest 0.5: torso length 26.5 px, body radius 6.38 px, chest radius 6.85 px, hip radius 5.74 px, and a leg length of 0.5 gives hip height 18.8 px. Repair example: size 0, mass 1, chest 0, legs 0 gives base length 11 px, body radius 3.63, hip radius 3.70, a requested hip height of 4.62 px and a minimum of 4.91 px, so the builder raises it by 0.29 px and notes that. Mutation at strength 0.35: float sigma = 0.035 of the range (0.056 for colour genes), a choice changes with probability 5.25 percent, and the stream seeds reroll with probability 3.5 percent (anatomy), 0 (colour), 12.25 percent (pattern) and 17.5 percent (motion).

## Alternatives

A sprite sheet drawn by hand has the best look and no variety. Layered sprite parts swapped at random give cheap variety but visible seams. A fully 3D model with a toon shader keeps one asset for every angle but costs more per creature. Interpolating between a few authored creatures gives smooth variety with little control. Breeding by crossing two parents (taking each gene from one of them) is a natural extension of the same schema.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: idlerunner00/procedural-pixel-creatures (MIT), read at the pinned commits above. This card is the registry's own description of that code.
