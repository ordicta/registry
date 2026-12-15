---
id: physics.virtual-character-with-stair-walking
title: "Virtual character controller with stair walking and floor sticking"
summary: "Move a virtual character by its own velocity, sliding along contacts, stepping up stairs, sticking to floors and pushing dynamic objects."
domain: physics
tags:
  - character-controller
  - stairs
  - virtual-character
  - physics
  - jolt
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: virtual-character-with-stair-walking.svg
  alt: "Outline of Virtual character controller with stair walking and floor sticking. Left: the 5 steps of the implementation sequence in order, from \"Create the virtual character from settings\" to \"Read its position and ground state\". Right: the implementation it describes: Jolt Physics virtual character example (jrouwe/JoltPhysics.js). Bottom: the main cost note."
references:
  - kind: code
    repo: jrouwe/JoltPhysics.js
    commit: 9d1d7aa73729b726c05402a28cbdbe129e5e2e43
    path: "Examples/character_virtual.html"
    lines: [325, 336]
    sha256: e828a77246af79c92d19b48fe316801608b9afb4a17a03d28e1d9508d415a20c
    licence: MIT
    note: "Creating the virtual character from its settings at the origin."
implementations:
  - id: jolt-physics-virtual-character-example
    variant: "Jolt Physics virtual character example"
    repo: jrouwe/JoltPhysics.js
    commit: 9d1d7aa73729b726c05402a28cbdbe129e5e2e43
    tech: "JavaScript, WebAssembly, Jolt Physics"
    licence: MIT
    summary: "An example that creates a virtual character and updates it each step with stair walking and floor sticking settings."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: jrouwe/JoltPhysics.js
        commit: 9d1d7aa73729b726c05402a28cbdbe129e5e2e43
        path: "Examples/character_virtual.html"
        lines: [325, 336]
        sha256: e828a77246af79c92d19b48fe316801608b9afb4a17a03d28e1d9508d415a20c
        licence: MIT
        note: "Creating the virtual character from its settings at the origin."
related:
  - physics.character-controller
  - physics.floating-capsule-character-controller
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

A virtual character is a character shape that the physics system does not treat as a normal rigid body. It has settings for its shape, maximum slope, mass and strength for pushing objects.

Each step, the character is updated with its velocity, up direction and settings. The update moves it, slides along contacts, and resolves penetration. An extended update can also try to walk up stairs: it moves up by the step height, forward, then back down, and keeps the result if it lands on walkable ground. It can also stick to the floor, moving down within a distance so the character stays grounded when walking down steps.

Because the character is virtual, it can push dynamic bodies without being pushed back unless that is wanted.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Create the virtual character from settings.
2. Set its velocity from input and gravity.
3. Update it each step, sliding along contacts.
4. Walk stairs and stick to floors when enabled.
5. Read its position and ground state.

## Pitfalls and failure modes

Step heights that are too large climb walls. Not sticking to floors makes characters bounce down slopes. Pushing strength affects gameplay.

## Performance notes

Updates cost collision queries around the character.

## Test vectors

The character climbs a step within the step height. Walking down stairs keeps it on the ground. A steep slope is not climbed.

## Alternatives

Rigid body characters. Kinematic sweep controllers.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: jrouwe/JoltPhysics.js (MIT), read at the pinned commit above. This card is the registry's own description of that code.
