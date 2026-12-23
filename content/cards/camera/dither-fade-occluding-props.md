---
id: camera.dither-fade-occluding-props
title: "Fading props that block a third-person camera with dithering"
summary: "Keep the hero visible behind scenery: fade props between the camera and the hero with an ordered dither pattern so materials stay opaque, fading out quickly and back in more slowly."
domain: camera
tags:
  - camera
  - occlusion
  - dither
  - fade
  - third-person
  - discovered-via-game-dna
status: draft
diagram:
  file: dither-fade-occluding-props.svg
  alt: "Outline of Fading props that block a third-person camera with dithering. Left: the 5 steps of the implementation sequence in order, from \"Register props that can occlude\" to \"Discard pixels by ordered dither in the shader\". Right: the implementation it describes: Game DNA elements/third-person-3d/module/third-person-3d.js module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/third-person-3d/module/third-person-3d.js"
    lines: [878, 897]
    sha256: 7d84525679c0bedc78a100d7cc40f1dc6447681207f537c5abd7c2a2ce11c9f0
    licence: MIT
    note: "Updating fade owners: testing each prop for occlusion or closeness, choosing a target coverage, and easing toward it, faster when fading out."
implementations:
  - id: lucemia-game-dna-third-person-3d
    variant: "Game DNA third-person-3d module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module implementing this technique, with drawing, input and deterministic timing driven by the game's own updates."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/third-person-3d/module/third-person-3d.js"
        lines: [878, 897]
        sha256: 7d84525679c0bedc78a100d7cc40f1dc6447681207f537c5abd7c2a2ce11c9f0
        licence: MIT
        note: "Updating fade owners: testing each prop for occlusion or closeness, choosing a target coverage, and easing toward it, faster when fading out."
related:
  - camera.third-person-camera
  - rendering.output-dithering
discovered_via:
  name: "Game DNA"
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: game-dna-2026-12-15
updated: 2026-12-23
leave_alone:
  - "Collision and line of sight. Fading changes how a prop is drawn, and the prop stays solid."
  - "The camera's position, which is settled before the fade is worked out."
---

## Inputs and assumptions

The game's own state, input and update loop; the module adds the technique on top without changing the game's rules unless noted.

## Reference mechanism

Props that can hide the hero are registered as fade owners, each with its materials and a coverage value from zero to one.

Each frame, every owner is tested: whether it stands between the camera and the hero, and how close it is to the camera. An occluding prop targets a low coverage, about an eighth; close props target a partial coverage; others stay solid.

The coverage eases toward the target, quickly when fading out and more slowly when returning. Instead of blending, the shader discards pixels whose ordered dither threshold is above the coverage, so the material stays opaque and needs no sorting or transparency.

## Data contract

Inputs: game state and input. Settings: the tunable values named above. State: the module's own timers, positions and flags. Output: drawing, events and results the game reads.

## Implementation sequence

1. Register props that can occlude.
2. Test each prop against the camera and hero.
3. Choose target coverage.
4. Ease coverage toward the target.
5. Discard pixels by ordered dither in the shader.

## Pitfalls and failure modes

Transparency causes sorting artefacts. Slow fade-out leaves the hero hidden. Dither can shimmer at low resolution.

## Performance notes

Work is bounded per fixed step; caches and pools are reused so frames allocate little.

## Test vectors

A pillar between the camera and hero fades to a sparse dither. Moving away restores it more slowly.

## Alternatives

Pulling the camera in. Alpha blending occluders.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
