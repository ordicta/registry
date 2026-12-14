---
id: procedural.physarum-slime-mold
title: Physarum slime mould simulation
summary: Thousands of agents each sense a trail map ahead, left and right, turn toward the strongest scent, step forward and deposit more scent, while the map fades and blurs; vein-like networks emerge.
domain: procedural
tags:
  - agents
  - simulation
  - compute-shader
  - emergent
  - trails
  - discovered-via-blueprintbin
status: draft
diagram:
  file: physarum-slime-mold.svg
  alt: 'Outline of Physarum slime mould simulation. Left: the 6 steps of the implementation sequence in order, from "Allocate two trail textures for ping-pong and an agent buffer" to "Tune sensor offset against rotation angle". Right: the implementation it describes: WebGPU slime simulation (SuboptimalEng/slime-sim-webgpu). Bottom: the main cost note.'
references:
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/shaders/compute-01-update-agents.wgsl
    lines:
      - 4
      - 47
    sha256: 0089c72ef2e3b7de49976c9c6e7d0035d98d4606617a2627680c989b0da7e407
    licence: NOASSERTION
    note: checkTrail in compute-01-update-agents.wgsl
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/shaders/compute-01-update-agents.wgsl
    lines:
      - 50
      - 91
    sha256: 5f1f7775fc425905fbeca4edee6e3a28dcb41842a366e563416a7588e1e22e49
    licence: NOASSERTION
    note: updateAgents in compute-01-update-agents.wgsl
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/shaders/compute-01-update-agents.wgsl
    lines:
      - 95
      - 145
    sha256: 3cbc7ee7e41e6f66d46d64f00bf90ab129afda746914f8816085ec1512f86f39
    licence: NOASSERTION
    note: zeroOrOne in compute-01-update-agents.wgsl
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/shaders/compute-02-fade-agents-trail.wgsl
    lines:
      - 4
      - 16
    sha256: 93c96df19772251e6eba5192614fc2457bbbdcaf196c17b62b03abd57c22b4de
    licence: NOASSERTION
    note: fadeAgentsTrail in compute-02-fade-agents-trail.wgsl
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/shaders/compute-03-blur-agents-trail.wgsl
    lines:
      - 4
      - 54
    sha256: 2003f6777ba91b5aea4d4c96d54d8064359b1a437d66ee4d14bb32845c7b8c08
    licence: NOASSERTION
    note: blurAgentsTrail in compute-03-blur-agents-trail.wgsl
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/main.ts
    lines:
      - 23
      - 49
    sha256: 9e5077f6aa3f0e80c35d9ae7473de5f3efba6f528e773a9289fabf42b97d1028
    licence: NOASSERTION
    note: canvasWidth in main.ts
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/main.ts
    lines:
      - 63
      - 96
    sha256: 7da2f5519b79be95be78cdc9a8171a4286d026feb0975813d0a380a105f0579e
    licence: NOASSERTION
    note: initializeGPUTextures in main.ts
  - kind: code
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    path: src/slime-mold/main.ts
    lines:
      - 104
      - 150
    sha256: 20141ed45822b5e87fcb626a2777a799245ab1276a4800ce99c046d84842a3ac
    licence: NOASSERTION
    note: gpuTextureForReadView in main.ts
  - kind: doc
    title: Jones, Characteristics of pattern formation and evolution in approximations of Physarum transport networks (2010)
    url: https://uwe-repository.worktribe.com/output/980579
implementations:
  - id: suboptimaleng-slime-sim-webgpu
    variant: WebGPU slime simulation
    repo: SuboptimalEng/slime-sim-webgpu
    commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
    tech: WGSL / TypeScript
    licence: NOASSERTION
    summary: "A WebGPU version with three compute passes per frame: move and steer every agent from three trail samples, subtract a decay from the trail texture, then optionally blur it with a 3x3 kernel before display."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/shaders/compute-01-update-agents.wgsl
        lines:
          - 4
          - 47
        sha256: 0089c72ef2e3b7de49976c9c6e7d0035d98d4606617a2627680c989b0da7e407
        licence: NOASSERTION
        note: checkTrail in compute-01-update-agents.wgsl
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/shaders/compute-01-update-agents.wgsl
        lines:
          - 50
          - 91
        sha256: 5f1f7775fc425905fbeca4edee6e3a28dcb41842a366e563416a7588e1e22e49
        licence: NOASSERTION
        note: updateAgents in compute-01-update-agents.wgsl
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/shaders/compute-01-update-agents.wgsl
        lines:
          - 95
          - 145
        sha256: 3cbc7ee7e41e6f66d46d64f00bf90ab129afda746914f8816085ec1512f86f39
        licence: NOASSERTION
        note: zeroOrOne in compute-01-update-agents.wgsl
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/shaders/compute-02-fade-agents-trail.wgsl
        lines:
          - 4
          - 16
        sha256: 93c96df19772251e6eba5192614fc2457bbbdcaf196c17b62b03abd57c22b4de
        licence: NOASSERTION
        note: fadeAgentsTrail in compute-02-fade-agents-trail.wgsl
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/shaders/compute-03-blur-agents-trail.wgsl
        lines:
          - 4
          - 54
        sha256: 2003f6777ba91b5aea4d4c96d54d8064359b1a437d66ee4d14bb32845c7b8c08
        licence: NOASSERTION
        note: blurAgentsTrail in compute-03-blur-agents-trail.wgsl
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/main.ts
        lines:
          - 23
          - 49
        sha256: 9e5077f6aa3f0e80c35d9ae7473de5f3efba6f528e773a9289fabf42b97d1028
        licence: NOASSERTION
        note: canvasWidth in main.ts
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/main.ts
        lines:
          - 63
          - 96
        sha256: 7da2f5519b79be95be78cdc9a8171a4286d026feb0975813d0a380a105f0579e
        licence: NOASSERTION
        note: initializeGPUTextures in main.ts
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/main.ts
        lines:
          - 104
          - 150
        sha256: 20141ed45822b5e87fcb626a2777a799245ab1276a4800ce99c046d84842a3ac
        licence: NOASSERTION
        note: gpuTextureForReadView in main.ts
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/main.ts
        lines:
          - 155
          - 202
        sha256: 36dc82dc146d3e3a10f0b8c3d7ca5311bcf78d2cccf92c716c2c55cbcaf82e4e
        licence: NOASSERTION
        note: copyTextureToTexture in main.ts
      - kind: code
        repo: SuboptimalEng/slime-sim-webgpu
        commit: 99ca2b7444ec41d84e12ffa2145c162b4a3aa74f
        path: src/slime-mold/main.ts
        lines:
          - 207
          - 255
        sha256: 7645ec6ff070e3e5b2a8888875ec68a0c63454e7f2355e2557c583c1b2098108
        licence: NOASSERTION
        note: requestAnimationFrame in main.ts
related:
  - ai.boids-flocking
  - procedural.worley-noise
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A trail texture (one channel is enough) and a buffer of agents, each with a position and a direction. Parameters: step size, sensor offset (how far ahead the sensors sit), sensor angle and rotation angle, decay per frame and whether to blur.

## Reference mechanism

Each frame starts with a motor step: an agent that has left the canvas has the matching direction component flipped so it bounces back, then moves one step along its normalised direction. Next comes sensing. The agent samples the trail at three points a fixed distance away: straight ahead and rotated left and right. Each sample sums a 3x3 block of texels around the point. If the forward reading beats both sides it keeps going; if both sides beat forward it turns one way or the other using a hash of the readings as a cheap random choice; otherwise it turns toward the stronger side. The agent then stamps a dot onto the trail texture. A second pass subtracts a constant decay from every texel, and a third optionally replaces each texel with the average of its 3x3 neighbourhood, which spreads the scent so nearby agents can find it. The positive feedback of following and reinforcing trails produces branching networks that keep reorganising.

## Data contract

Agent: position vec2, direction vec2. Trail: 2D texture, read in one pass and written to a second texture (ping-pong). Uniforms: resolution, stepSize, sensorOffset, rotationAngle in degrees, decayT, blur on or off. One compute invocation per agent for the update pass and one per texel for the fade and blur passes.

## Implementation sequence

1. Allocate two trail textures for ping-pong and an agent buffer; scatter agents with random directions.
2. Agent pass: bounce at the edges, move one step, sample forward, left and right sensors as 3x3 sums, choose a new direction, write a dot.
3. Fade pass: subtract the decay from every texel.
4. Blur pass: average each texel's 3x3 neighbourhood, or copy through if blur is off.
5. Swap the textures and display the result, optionally mapping intensity through a colour ramp.
6. Tune sensor offset against rotation angle: wide angles with short offsets give fine meshes, narrow angles with long offsets give long veins.

## Pitfalls and failure modes

Reading and writing the same texture in one pass races; ping-pong between two. Agents writing dots concurrently can collide; at these densities the lost writes are invisible, but counts are not exact. Without decay the map saturates to white and steering stops working. A tie-break that always turns the same way makes every agent drift in circles; the reference uses a hash of the readings, which still leans one way, so a proper random number per agent is better.

## Performance notes

Cost is linear in agents for the update pass and in texels for the fade and blur passes. The reference dispatches one agent per workgroup in the update pass, which is simple but leaves most of each GPU wavefront idle; 64 agents per workgroup is the usual choice. No numbers were measured for this card.

## Test vectors

With decay 1.0 (full) and no blur, the trail after a frame shows only that frame's dots. A single agent on an empty map with zero readings everywhere falls into the tie case and turns every step, tracing a polygon of exterior angle equal to the rotation angle. Two agents walking toward each other along a pre-drawn line stay on it as long as the forward reading exceeds both side readings.

## Alternatives

Reaction-diffusion (Gray-Scott) makes similar organic patterns from two chemical fields without agents. Boids produce flocking motion but no persistent trail network. Space colonisation grows branching structures toward attractor points and suits trees and veins that should not change once grown.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: SuboptimalEng/slime-sim-webgpu (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
