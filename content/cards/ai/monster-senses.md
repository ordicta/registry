---
id: ai.monster-senses
title: Monster hearing, sight and alertness
summary: "Give monsters senses that feed one alertness value: noise travels along paths with costs for doors and walls and fades with the square of that distance, sight needs a clear line and light, and alertness drives state."
domain: ai
tags:
  - perception
  - stealth
  - roguelike
  - ai-state
  - sound
  - discovered-via-blueprintbin
status: draft
diagram:
  file: monster-senses.svg
  alt: 'Outline of Monster hearing, sight and alertness. Left: the 6 steps of the implementation sequence in order, from "Assign sound costs to tiles" to "Drive state changes (wake, sleep, flee, recover) from alertness and fear". Right: the implementation it describes: Hauberk monsters and sound (munificent/hauberk). Bottom: the main cost note.'
references:
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/stage/sound.dart
    lines:
      - 60
      - 106
    sha256: 00ad907e8bbf1f3dab88166dcedbc2604cffd596219347c4895ecdfa60a2fbef
    licence: NOASSERTION
    note: _heroAuditoryDistance in sound.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/stage/sound.dart
    lines:
      - 109
      - 143
    sha256: fce495374311ba3ef1875881655f7556d3dc0d64099dd4e422c70f51f14c647c
    licence: NOASSERTION
    note: _tileCost in sound.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/monster/monster.dart
    lines:
      - 238
      - 288
    sha256: 665d96f344a3f94282c6770e6f31a898401cdeb1c0f9630829216cc73349c72b
    licence: NOASSERTION
    note: _seeHero in monster.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/monster/monster.dart
    lines:
      - 304
      - 319
    sha256: e3ebc35782367be7ddc8bbbc16668c028a3163d06b146671c3d0028f8f408dac
    licence: NOASSERTION
    note: hear in monster.dart
implementations:
  - id: munificent-hauberk
    variant: Hauberk monsters and sound
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    tech: DART
    licence: NOASSERTION
    summary: Bob Nystrom's Hauberk roguelike measures how far the hero's noise travels with a pathfinder whose step costs depend on tiles, turns that into a volume that falls off quadratically, adds it times each breed's hearing to alertness, and changes monster state between asleep, awake and afraid from alertness and fear.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/sound.dart
        lines:
          - 11
          - 51
        sha256: 273f7af46ea0049bb897e30bc91a798b395faad42fe61a06decc578406e338c1
        licence: NOASSERTION
        note: dirty in sound.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/sound.dart
        lines:
          - 60
          - 106
        sha256: 00ad907e8bbf1f3dab88166dcedbc2604cffd596219347c4895ecdfa60a2fbef
        licence: NOASSERTION
        note: _heroAuditoryDistance in sound.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/sound.dart
        lines:
          - 109
          - 143
        sha256: fce495374311ba3ef1875881655f7556d3dc0d64099dd4e422c70f51f14c647c
        licence: NOASSERTION
        note: _tileCost in sound.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/flow.dart
        lines:
          - 24
          - 80
        sha256: 3ed6565d59785c7c516374e593b79fd0a24f87d49662df5bc4a1fb8d7fee3564
        licence: NOASSERTION
        note: includeDiagonals in flow.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/flow.dart
        lines:
          - 106
          - 119
        sha256: 5392c6453dfb62df829997cb8d57bb9a28b06faecaf6e80b60ed318185d34d8b
        licence: NOASSERTION
        note: costAt in flow.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/flow.dart
        lines:
          - 216
          - 262
        sha256: 70c4ad6767616b8c20bb4afe41a7f00e654d36328480fa9fd6edd6f0c54fb7d3
        licence: NOASSERTION
        note: _processNext in flow.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 49
          - 71
        sha256: a035f103b798b18dd4ed35d5a4f23c98b8b988697b0a7139a676236b08c8a31a
        licence: NOASSERTION
        note: _alertness in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 151
          - 202
        sha256: 7ecc95f655bf7766d392648b678aed84ee3c6faebcf0d7bb516a7bca20178092
        licence: NOASSERTION
        note: onGetAction in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 204
          - 236
        sha256: d9e3dff138592fcde11d156b1bd4e01f4a1574080d2a70bbe27c863820200b9a
        licence: NOASSERTION
        note: _awakenPercent in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 238
          - 288
        sha256: 665d96f344a3f94282c6770e6f31a898401cdeb1c0f9630829216cc73349c72b
        licence: NOASSERTION
        note: _seeHero in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 304
          - 319
        sha256: e3ebc35782367be7ddc8bbbc16668c028a3163d06b146671c3d0028f8f408dac
        licence: NOASSERTION
        note: hear in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/monster/monster.dart
        lines:
          - 477
          - 511
        sha256: 62fdb6d49dbcefcfe4e53202933a41ea57134a74af65aac79f86caefd2eda079
        licence: NOASSERTION
        note: ChangeMonsterStateAction in monster.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/fov.dart
        lines:
          - 9
          - 52
        sha256: ef75ad618a4381e31fc7cfc37111c6b331e7e084548d6d3b7ffcfbdc886ffb6b
        licence: NOASSERTION
        note: refresh in fov.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/fov.dart
        lines:
          - 118
          - 143
        sha256: 29b714d1902973e4069b0a8b318506f17d0d519e2f0e2b30cf9d344bf2a97655
        licence: NOASSERTION
        note: _projection in fov.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/stage/fov.dart
        lines:
          - 145
          - 203
        sha256: 0b054ed4ee2c77f5094f46cc4cbaf9308ba66b1c3117010ae2fb7d7d5fcf0c48
        licence: NOASSERTION
        note: _addShadow in fov.dart
related:
  - ai.shadowcasting-fov
  - ai.flow-field-pathfinding
  - ai.utility-ai
  - ai.behaviour-trees
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-23
leave_alone:
  - "The map. Sound costs are looked up from the tiles, and working out a volume does not change them."
  - "The noise value of the player's action, which hearing scales by distance and breed but does not set."
---

## Inputs and assumptions

A tile map with walls, doors and open floor, the player position and how much noise their action makes, light levels per tile, and per-breed hearing and vision stats.

## Reference mechanism

Sound does not travel in straight lines through walls. Hauberk computes an auditory distance from the hero to each monster with a pathfinder over the map: open floor costs little, closed doors cost more, walls are expensive but not impassable, and the search stops once the cost exceeds a maximum. If no path exists it uses the nearest reachable point. The result is cached and refreshed when the map or hero moves. Volume is the normalised remaining distance squared, so a sound is loud close by and fades quickly, while even a monster with poor hearing notices a hero right next to it. Each turn a monster adds the volume of the hero's noise times its breed's hearing to its alertness and clamps it. Sight is a separate test: a sightless breed sees nothing; otherwise the hero must be in the monster's field of view and on a lit tile, and the amount noticed scales with illumination and distance. Alertness decays over time. A state machine reads it: asleep monsters wake up with a probability based on alertness; awake monsters whose noticing falls near zero go back to sleep and reset alertness; fear above a breed's threshold makes them afraid, and they recover courage when fear falls to zero.

## Data contract

Sound: maxDistance, tile cost function, cached flow from the hero, volume(d) = ((max - d) / max)^2. Monster: alertness in [0, max], fear, state (asleep, awake, afraid), breed hearing and vision multipliers. Hooks: hear(volume), seeHero() returning a notice amount, awaken().

## Implementation sequence

1. Assign sound costs to tiles: floor, doors, walls.
2. Run a bounded pathfinder from the noise source to get each monster's auditory distance.
3. Convert distance to volume with a quadratic falloff and add volume times hearing to alertness.
4. Test sight with field of view and illumination and add what is noticed.
5. Decay alertness each turn.
6. Drive state changes (wake, sleep, flee, recover) from alertness and fear.

## Pitfalls and failure modes

Euclidean distance lets monsters hear through solid walls; use path cost. Recomputing the sound path every turn for every monster is slow; cache it from the hero. Linear falloff makes distant monsters wake too easily. Sight checks that ignore light make stealth in dark areas impossible.

## Performance notes

One bounded pathfind from the hero per refresh serves every monster; the rest is constant work per monster per turn. No numbers were measured for this card.

## Test vectors

With maxDistance 16, a monster at auditory distance 8 hears volume 0.25 and one at distance 16 hears 0. A closed door between them raises the distance by the door cost. A monster with hearing 2 gains twice the alertness of one with hearing 1 from the same noise.

## Alternatives

Noise events broadcast within a radius are simpler for real-time games. Navmesh path length can replace tile pathfinding in 3D. Utility or behaviour-tree AIs can consume the same alertness value for richer reactions.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: munificent/hauberk (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
