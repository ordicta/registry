---
id: rendering.ribbon-motion-trails
title: "Ribbon trails from recent positions"
summary: "Draw a fading ribbon behind a moving point from its recent positions and ages, smoothed with a centripetal Catmull-Rom curve and tapered with age, starting a new strip after teleports, gaps or scene changes."
domain: rendering
tags:
  - trails
  - motion
  - ribbons
  - splines
  - effects
  - discovered-via-game-dna
status: draft
diagram:
  file: ribbon-motion-trails.svg
  alt: "Outline of Ribbon trails from recent positions. Left: the 6 steps of the implementation sequence in order, from \"For each trail, age stored points and drop those past the life, keeping one expired tail point\" to \"Build edges with width and alpha tapered by age, and draw the quads between samples\". Right: the implementation it describes: Game DNA ribbon trails module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/ribbon-trails/module/ribbon-trails.js
    lines:
      - 160
      - 166
    sha256: 9f63f615ca45199cb043a558425de80583f47ffa335cb4cf269b15e187c4c267
    licence: MIT
    note: "Teleport threshold, the larger of a fixed distance and 3.5 times the recent average step, and breaking the current strip."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/ribbon-trails/module/ribbon-trails.js
    lines:
      - 168
      - 246
    sha256: a4f3bcafd17dae4dd5c4e7b84497d23e62c67e3c9b8a99de1b6ae02e26af8b3d
    licence: MIT
    note: "Update: age and trim points, sample the source, break the strip on cuts, space changes or jumps, fade by speed, and add arc samples for fast blade swings."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/ribbon-trails/module/ribbon-trails.js
    lines:
      - 264
      - 291
    sha256: 03573fb1a270341428335019f4a6ad5c878064e0d1d5879f6d2aac9a3bc0bf0c
    licence: MIT
    note: "Centripetal Catmull-Rom sampling through the recorded points, with reflected end points and interpolated age."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/ribbon-trails/module/ribbon-trails.js
    lines:
      - 292
      - 316
    sha256: 469761b9b9aa224c8e150268a46f539ac598826dd229987458c35f814777e303
    licence: MIT
    note: "Ribbon edges: width and alpha tapered by age, colour blended along the trail, and a swept band from hilt to tip for blades."
implementations:
  - id: lucemia-game-dna-ribbon-trails
    variant: "Game DNA ribbon trails module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module for blade, dash, projectile and wake trails. Each trail follows a source callback, keeps points only while they are younger than the trail life, holds still points in place while the tail drains, and draws smooth or pixel ribbons, optionally additive, with a reduced-motion option that shortens the life."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/ribbon-trails/module/ribbon-trails.js
        lines:
          - 147
          - 147
        sha256: 865d3dd110fc6a6f0dfc9cb98510f241dccbfbc1527188b23cd8bd6214a9e6c6
        licence: MIT
        note: "Trail life, with reduced motion shortening it to 60 percent."
related:
  - animation.catmull-rom-splines
  - rendering.particle-system-emitters
  - terrain.vehicle-track-deformation
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-14
---

## Inputs and assumptions

Moving things whose path should leave a visible streak: a sword swing, a dash, a projectile, a boat wake. Each trail has a source callback that returns the current position, optionally a second point such as a blade's hilt, visibility and a cut flag. The game calls update with the elapsed time and draws trails with the camera offset. Frozen frames, such as during hit-stop, pass zero time.

## Reference mechanism

A ribbon trail is a strip built from where a point has recently been. In the Game DNA module each update ages every stored point by the elapsed time and removes points older than the trail's life, keeping one expired point so the tail end fades smoothly instead of vanishing abruptly. If no time passed, nothing ages and nothing is sampled, so trails freeze with the world. A single update longer than the whole life breaks the strip.

The source is sampled once per update. If the source is missing or hidden, the strip ends. If the new sample asks for a cut, changes coordinate space, or is farther from the last point than the teleport threshold, the strip ends and a new one begins at the sample. The threshold is the larger of a fixed distance, 72 pixels at scale 1 by default, and 3.5 times the recent average step, so fast objects do not break their own trails. Trail strength fades in with speed below a minimum, so a slow drift leaves little or no trail.

If the point barely moved, the head stays in place and the tail drains into it rather than adding points. Otherwise the point is appended. For a blade that gives both tip and hilt, a fast swing inserts up to eight extra samples along the arc around the hilt, interpolating blade angle and length, rather than along the straight line between samples, so the swept band follows the swing.

To draw, the stored points are smoothed with a centripetal Catmull-Rom spline, which avoids loops and cusps. End points are reflected to define the curve at the ends. Each spline sample carries its interpolated age as a fraction of the life. The ribbon edges are offset along the normal by half the width, and width and alpha are multiplied by one minus the age fraction raised to taper and fade powers. Colour blends from the head colour to the tail colour with age. For a sword, the trail is instead a band spanning the blade, and as that band grows older its inner edge moves outward until it meets the outer edge at the tip.

## Data contract

Trail: id, kind (blade, dash, projectile, wake), source callback, life, width, colours, blend, teleport distance, minimum speed. Sample: position, optional base point, space, alpha, cut flag. State: strips of points with age and strength, open flag, last sample, average step. Parameters: default life, width, taper, fade, smoothing subdivisions, reduced motion. Output: drawn ribbon geometry.

## Implementation sequence

1. For each trail, age stored points and drop those past the life, keeping one expired tail point.
2. Skip sampling when the elapsed time is zero.
3. Sample the source; end the strip if it is missing, hidden, cut, in another space or jumped too far.
4. Append the new point, adding arc samples for fast blade swings, or hold the head if it barely moved.
5. Smooth each strip with a centripetal Catmull-Rom spline.
6. Build edges with width and alpha tapered by age, and draw the quads between samples.
7. Remove trails marked for removal once their strips are gone.

## Pitfalls and failure modes

Joining points across a teleport draws a long streak across the screen. Adding points while standing still piles them up and wastes work. Straight segments between samples look angular for fast curves. Drawing trails in screen space while the camera moves leaves them behind incorrectly unless samples are stored in world space. Letting trails keep ageing during hit-stop makes them shrink while everything else is frozen.

## Performance notes

Cost grows with the number of stored points times the smoothing subdivisions. Capping points per strip and lowering subdivisions keeps it cheap. Additive blending costs the same as normal blending on most GPUs. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026. A point moving 5 px per update with an average step near 5 px has a teleport threshold of 72 px at scale 1, so a jump of 100 px starts a new strip. With taper 1, a sample at half its life has half the head width; with fade 1 its alpha is halved. A blade swinging quickly inserts extra samples along the arc, at most eight per update.

## Alternatives

Particle trails emitted along the path. A history texture that stores recent positions, as used for vehicle tracks in snow. Screen-space motion blur, which streaks the whole image rather than a chosen object.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
