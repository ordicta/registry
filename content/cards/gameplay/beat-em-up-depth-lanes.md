---
id: gameplay.beat-em-up-depth-lanes
title: "Beat-'em-up depth lanes with jump height and contact shadows"
summary: "Give side-view brawler characters a depth on the floor, sort drawing by depth, treat jumps as height above the floor with a shrinking contact shadow, and allow hits only at similar depth."
domain: gameplay
tags:
  - beat-em-up
  - depth
  - lanes
  - side-view
  - sorting
  - discovered-via-game-dna
status: draft
diagram:
  file: beat-em-up-depth-lanes.svg
  alt: "Outline of Beat-'em-up depth lanes with jump height and contact shadows. Left: the 6 steps of the implementation sequence in order, from \"Define floor bands and store depth for each character\" to \"Test hits using horizontal overlap and depth tolerance\". Right: the implementation it describes: Game DNA belt depth module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/belt-depth/module/belt-depth.js"
    lines: [103, 110]
    sha256: 53ecc2dc02a17a04c6773c82e81f0c4be49adb0897c871261bae512ff02b9c75
    licence: MIT
    note: "Checking whether two characters are close enough in depth to reach each other."
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/belt-depth/module/belt-depth.js"
    lines: [235, 247]
    sha256: 34c1d0c265e21ccb5ec037e59e0fb12f4ed732f0524b3d3ee8efc506c93598c1
    licence: MIT
    note: "Preparing draw items: finding the floor under each character, its depth, its jump height and its sort key."
implementations:
  - id: lucemia-game-dna-belt-depth
    variant: "Game DNA belt depth module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that stores depth apart from the sprite position, keeps characters on walkable floor bands including raised platforms and pits, draws textured floors, contact shadows that shrink and fade with height, reach cues, and renders shadows first and then characters in depth order."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/belt-depth/module/belt-depth.js"
        lines: [248, 262]
        sha256: 0e4bbc1a805afda9b13f34d5e595981187bac7103a351746dc1b57cd10809a31
        licence: MIT
        note: "Rendering: contact shadows on the floor under every sprite, then reach cues."
related:
  - camera.platformer-camera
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

A side-view scene with a floor band. Each character has a horizontal position, a depth on the floor, and a drawn vertical position that includes jumps. The game supplies the feet position and width of each character and draws the sprites itself.

## Reference mechanism

Depth is stored separately from the drawn position. Moving up or down the floor changes depth and moves the sprite vertically on screen, while a jump raises the sprite without changing depth. The floor height under the feet is found from floor bands; if the feet are over an edge, the floor is checked a little to each side. Jump height is the difference between the floor plus depth and the feet position.

Drawing order uses the floor position plus depth, so characters closer to the viewer are drawn later and overlap those behind. Contact shadows are drawn first, all on the floor under the feet, and become smaller and lighter as jump height grows, and are skipped over pits. Optional reach cues show on the floor where an attack can land.

An attack connects only if the horizontal overlap is right and the depth difference is within a tolerance.

## Data contract

Inputs: characters with feet positions and widths, floor bands, draw callbacks. Settings: depth tolerance, lane speed, shadow scale and fade, reach cues. State: depth per character, floor runs, statistics. Output: draw order, shadows, reach results.

## Implementation sequence

1. Define floor bands and store depth for each character.
2. Move depth when walking up or down the floor, and keep characters inside the band.
3. Compute jump height from the floor under the feet.
4. Draw contact shadows on the floor, scaled by height.
5. Sort characters by floor position plus depth and draw them.
6. Test hits using horizontal overlap and depth tolerance.

## Pitfalls and failure modes

Using the drawn vertical position as depth makes jumping characters sort wrongly. Shadows that follow the sprite into the air lose the sense of height. Hits that ignore depth let attacks connect across lanes. Characters walking off floor edges need the floor checked beside the feet.

## Performance notes

Sorting is a small list per frame. Shadows are simple ellipses.

## Test vectors

Two characters at the same depth overlap in draw order by horizontal position only as tie-break. A jumping character keeps its depth and its shadow stays on the floor and shrinks. An attack misses if the depth difference exceeds the tolerance.

## Alternatives

Full 3D with a side camera handles depth naturally but costs more. Simple 2D without depth suits platformers.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
