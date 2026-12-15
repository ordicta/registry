---
id: lighting.accumulative-soft-shadow-plane
title: "Soft contact shadows built up over several frames"
summary: "Render soft shadows onto a ground plane by accumulating shadow renders: each frame jitter the lights slightly, render the shadow into one of two buffers, blend it with the previous accumulation, and show it on a transparent plane."
domain: lighting
tags:
  - shadows
  - soft-shadows
  - accumulation
  - contact-shadows
  - drei
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: accumulative-soft-shadow-plane.svg
  alt: "Outline of Soft contact shadows built up over several frames. Left: the 5 steps of the implementation sequence in order, from \"Create two render targets for accumulation\" to \"Show the result on the plane and fade opacity in\". Right: the implementation it describes: drei AccumulativeShadows (pmndrs/drei). Bottom: the main cost note."
references:
  - kind: code
    repo: pmndrs/drei
    commit: cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823
    path: "src/core/AccumulativeShadows.tsx"
    lines: [157, 176]
    sha256: b8839aea34efd6feffe7eebcd4c877e026ded086d6193b257d308f8225ca1967
    licence: MIT
    note: "Updating the accumulation: raising plane opacity over the blend window, updating lights and the progressive light map."
implementations:
  - id: drei-accumulativeshadows
    variant: "drei AccumulativeShadows"
    repo: pmndrs/drei
    commit: cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823
    tech: "TypeScript, React Three Fiber, Three.js"
    licence: MIT
    summary: "A component with a progressive light map that ping-pongs between two render targets and blends each new shadow sample into the accumulated result."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: pmndrs/drei
        commit: cde4f6aedb2a8a2cc22ea6b6b5209ce4dca3d823
        path: "src/core/AccumulativeShadows.tsx"
        lines: [157, 176]
        sha256: b8839aea34efd6feffe7eebcd4c877e026ded086d6193b257d308f8225ca1967
        licence: MIT
        note: "Updating the accumulation: raising plane opacity over the blend window, updating lights and the progressive light map."
related:
  - rendering.percentage-closer-soft-shadows
  - rendering.screen-space-contact-shadows
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

A progressive light map keeps two render targets and alternates which one holds the accumulated shadow. Each update renders the shadow from the light, with the light position jittered within a small area so samples differ, and blends the new sample with the previous accumulation using a weight based on the blend window.

Over a number of frames the samples average into a soft shadow. The result is shown on a plane with a transparent material, and the plane's opacity rises gradually so the shadow fades in rather than popping. In temporal mode updates continue, blending new samples so moving lights or objects settle over time.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Create two render targets for accumulation.
2. Each update jitter the lights.
3. Render the shadow sample from the light.
4. Blend it with the previous accumulation and swap buffers.
5. Show the result on the plane and fade opacity in.

## Pitfalls and failure modes

Moving objects leave ghosting unless accumulation resets. Too few samples look noisy. Jitter that is too wide blurs shadows too much.

## Performance notes

Cost is one shadow render per update; the result is reused while the scene is still.

## Test vectors

After many frames a point light casts a soft-edged shadow. Moving the light makes the shadow re-converge.

## Alternatives

Percentage-closer soft shadows. Baked shadow maps.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: pmndrs/drei (MIT), read at the pinned commit above. This card is the registry's own description of that code.
