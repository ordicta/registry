---
id: audio.spatial-and-stereo-sound-panning
title: "Placing sounds in stereo and 3D space with panner nodes"
summary: "Pan a sound left or right, or place it in 3D around a listener: route each sound through a stereo panner node, or a spatial panner when stereo panning is unavailable, set pan or position on the audio clock, and keep a listener position."
domain: audio
tags:
  - audio
  - panning
  - spatial-audio
  - webaudio
  - howler
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: spatial-and-stereo-sound-panning.svg
  alt: "Outline of Placing sounds in stereo and 3D space with panner nodes. Left: the 5 steps of the implementation sequence in order, from \"Create the audio context and sounds\" to \"Update positions as sources or the listener move\". Right: the implementation it describes: howler.js spatial plugin (goldfire/howler.js). Bottom: the main cost note."
references:
  - kind: code
    repo: goldfire/howler.js
    commit: 1d3053576a860e9854645493ad6c4a72c6cc6e45
    path: "src/plugins/howler.spatial.js"
    lines: [222, 240]
    sha256: c6844d83f4bfff6236c7dc16dee547713f52f221fef07d427935dd3e21ca0aba
    licence: MIT
    note: "Stereo panning of a sound: creating a panner if needed and setting the pan on a stereo panner or a spatial panner fallback."
implementations:
  - id: howler.js-spatial-plugin
    variant: "howler.js spatial plugin"
    repo: goldfire/howler.js
    commit: 1d3053576a860e9854645493ad6c4a72c6cc6e45
    tech: "JavaScript, Web Audio"
    licence: MIT
    summary: "A plugin that adds stereo and 3D positioning to sounds, using stereo panner nodes where available and panner nodes otherwise."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: goldfire/howler.js
        commit: 1d3053576a860e9854645493ad6c4a72c6cc6e45
        path: "src/plugins/howler.spatial.js"
        lines: [222, 240]
        sha256: c6844d83f4bfff6236c7dc16dee547713f52f221fef07d427935dd3e21ca0aba
        licence: MIT
        note: "Stereo panning of a sound: creating a panner if needed and setting the pan on a stereo panner or a spatial panner fallback."
related:
  - audio.binaural-hrtf
  - audio.distance-attenuation-doppler
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-23
leave_alone:
  - "Sounds that play without Web Audio. The pan call returns early for them and changes nothing."
  - "Other playing copies of a sound when one copy's id is given. Only that copy is moved."
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

Each playing sound can be routed through a panner node inserted between its source and the output. For stereo panning, a stereo panner node is used when the browser supports it; otherwise a spatial panner node is used with equal-power panning, and the pan value is set as its x position.

Values are applied at the current audio context time so changes happen in step with playback. A pan can be set for a whole group of sounds or for one sound id.

For 3D placement, a sound has a position, and optionally an orientation and a distance model with reference distance, maximum distance and rolloff. The global listener has its own position and orientation, so sounds move relative to the listener.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Create the audio context and sounds.
2. Insert a stereo or spatial panner for each sound that needs placement.
3. Set pan or 3D position at the current audio time.
4. Set listener position and orientation.
5. Update positions as sources or the listener move.

## Pitfalls and failure modes

Setting positions without timing can click. Browser support differs, so fallbacks matter. Sounds not connected through the panner ignore placement.

## Performance notes

Panner nodes are native audio nodes; cost grows with the number of positioned sounds.

## Test vectors

Panning to -1 plays on the left. Moving a 3D sound behind the listener changes its perceived direction.

## Alternatives

Manual gain per channel. Full HRTF spatial audio.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: goldfire/howler.js (MIT), read at the pinned commit above. This card is the registry's own description of that code.
