---
id: gameplay.hit-stop-and-screen-shake
title: "Hit-stop with screen shake and hit flash"
summary: "Make a hit land by freezing the simulation for a few frames, jolting the play area along the blow's direction in pixel-aligned steps, and flashing the struck sprite white, with strength presets and caps so long chains cannot stall the game."
domain: gameplay
tags:
  - hit-stop
  - screen-shake
  - hit-flash
  - game-feel
  - combat-feedback
  - discovered-via-game-dna
status: draft
diagram:
  file: hit-stop-and-screen-shake.svg
  alt: "Outline of Hit-stop with screen shake and hit flash. Left: the 6 steps of the implementation sequence in order, from \"Keep a counter of freeze frames left and a counter of consecutive frozen frames\" to \"Draw the play field clipped and shifted by the offset, fill the exposed edge, and draw flashing sprites in white\". Right: the implementation it describes: Game DNA hit-stop, shake and flash module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/hit-stop-shake/module/hit-stop-shake.js
    lines:
      - 107
      - 124
    sha256: b5487c43f934ed939b9663e7123a674b55368cd7cd3602b5a813634275382a6a
    licence: MIT
    note: "Starting a shake: a weaker new shake is dropped while a stronger one still has amplitude left."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/hit-stop-shake/module/hit-stop-shake.js
    lines:
      - 125
      - 131
    sha256: 87fc61995d0d257d16c7d80abd123cb438b14aac505f5add96787aa8a99b4c12
    licence: MIT
    note: "Freeze length: a new hit replaces the remaining freeze only if it is longer, and a cooldown after the chain cap blocks new freezes."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/hit-stop-shake/module/hit-stop-shake.js
    lines:
      - 158
      - 175
    sha256: 83d2877b37b28a7292897098e51a3b765cfff75f9f6454bcdc3aa43dbfa84c45
    licence: MIT
    note: "One frame of the gate: countdown of the freeze, the chain cap that forces a step, and shake and flashes that keep advancing while frozen."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/hit-stop-shake/module/hit-stop-shake.js
    lines:
      - 176
      - 186
    sha256: 86d4bd3841619d42cb18cb54cba0fd0ef4f9ae62bc814fc2692e829f5655860c
    licence: MIT
    note: "The step gate: splits elapsed time into 60 Hz frames and returns whether the world should run."
implementations:
  - id: lucemia-game-dna-hit-stop-shake
    variant: "Game DNA hit-stop, shake and flash module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that sits in front of the fixed step. A hit picks one of three strength presets that scale freeze length, shake amplitude, shake length and flash frames. Overlapping freezes take the longer remainder, a chain cap forces the world to step after too many frozen frames in a row, and the shake uses seeded whole-pixel offsets that flip side every two frames."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/hit-stop-shake/module/hit-stop-shake.js
        lines:
          - 133
          - 153
        sha256: 74cc5bd1d95e21d4bc579ab67ce553886d1e7a445af5e1c45c272c67d1e568b1
        licence: MIT
        note: "hit(): maps strength to a preset and starts freeze, shake, sprite flash and screen flash."
related:
  - camera.impulse-camera-shake
  - tooling.fixed-timestep
  - gameplay.platformer-game-feel
  - animation.squash-and-stretch
discovered_via:
  name: Game DNA
  url: https://game-dna.pages.dev/site/preview/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: game-dna-2026-12-14
updated: 2026-12-22
leave_alone:
  - "Damage, health and hit detection. The module hears about a blow only after the game has accepted it."
  - "The HUD, which is drawn after the shaken view is closed and so stays still."
  - "World state during a freeze. Movement, input and random numbers wait until the step gate opens again."
---

## Inputs and assumptions

A game with a fixed simulation step (commonly 60 Hz) and a draw pass that can offset the play field. Hits are reported by the game at the moment damage is accepted, with a strength (light, heavy or a finishing blow), the struck target and the direction of the blow. The module changes nothing about damage; it only decides when the world is allowed to advance and how the frame is drawn. A reduced-motion setting turns shake off and shortens flashes.

## Reference mechanism

Hit-stop is a short pause in the simulation at the moment of impact. Because the attacker, the target and the effects all hold still for a few frames, the blow reads as heavy even though the game state has not changed. In the Game DNA module the pause is counted in fixed frames, not milliseconds. Each hit strength maps to a preset: a light hit freezes for half the base stop, a heavy hit for the base stop and a finishing blow for twice it; the same presets scale shake amplitude and length and the number of flash frames. The base stop defaults to 6 frames and the base shake to 4 pixels.

Freezes do not add up. When a new hit arrives while a freeze is still running, the remaining freeze becomes whichever is longer, so a flurry of hits cannot stretch the pause without limit. There is also a chain cap, 30 frames by default: if the world has been frozen for that many frames in a row, the next frame is forced to run, and a cooldown of the same length then refuses new freezes. This protects against a bug where the hit is reported on every frame.

The step gate is meant to be the first thing in the fixed update. It collects elapsed time in an accumulator and runs one tick per 60 Hz frame. A tick returns false while frozen; the game then skips everything that changes the state, including input consumption and random numbers, so input pressed during the freeze is applied on the first frame after it. Shake and flashes keep advancing during the freeze, which gives the familiar look of a still frame that trembles.

The shake is deterministic. A new shake is ignored if the shake already running still has at least as much amplitude left. Each frame the amplitude falls linearly with the shake's progress, never below one pixel until the end. The horizontal offset flips sign every two frames and starts on the side of the blow; the vertical offset is a seeded choice of up, down or zero at half the amplitude, and is zero when the amplitude is below two pixels. Offsets are whole pixels so pixel art stays crisp. Drawing clips to the play field, shifts it by the offset and fills the strip left uncovered. A sprite flash redraws the struck sprite with its visible pixels turned white for one or two frames; a finishing blow can also flash the whole screen briefly.

## Data contract

Hit in: strength (light, heavy, finisher, or a number mapped to those), target id, impact point, blow direction. Parameters: base stop frames, base shake pixels, flash mode, chain cap, reduced motion. State: frames of freeze left, frames frozen in a row, cooldown, current shake (amplitude, length, frame, direction, seed), per-target flash counters, screen flash counter. Step out: true to run the world, false to skip it. Draw out: integer offset, per-target flash state.

## Implementation sequence

1. Keep a counter of freeze frames left and a counter of consecutive frozen frames.
2. On a hit, map the strength to a preset and set the freeze to the longer of the preset and what is left.
3. Start a shake only if it is stronger than what remains of the current one, recording the blow direction.
4. At the top of the fixed step, split elapsed time into fixed frames; for each frame count down the freeze and return false while it lasts, unless the chain cap is reached.
5. Advance shake and flash timers every frame, frozen or not, and compute whole-pixel offsets from the shake's progress.
6. Draw the play field clipped and shifted by the offset, fill the exposed edge, and draw flashing sprites in white.
7. Clear all state when a battle, level or life starts.

## Pitfalls and failure modes

If the hit is reported on every frame that the two hitboxes stay in contact, the freeze begins again each frame; the chain cap hides this but the game still stutters, so report each hit once. If the gate is not first, input or timers can advance during the freeze and the pause loses its effect. Offsetting the whole canvas moves the HUD too; clip to the play field. Fractional offsets blur pixel art. Adding freezes instead of taking the longest makes multi-hit attacks stall. Without a reduced-motion option, shake can cause discomfort.

## Performance notes

The gate and shake are a handful of arithmetic operations per frame. The sprite flash can be done by drawing the sprite into a small offscreen buffer and filling it white with a source-in composite, once per flashing sprite. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026 with the defaults (stop 6 frames, shake 4 px). A heavy hit freezes 6 frames and shakes at 2 px for 10 frames. A finishing blow freezes 12 frames, shakes at 4 px for 18 frames and flashes the sprite for 2 frames; a light hit freezes 3 frames and shakes at 1 px for 6 frames. A heavy hit arriving with 4 freeze frames left leaves 6; a light hit arriving then leaves 6 as well. Shake offsets for a 4 px shake to the right begin +4, +3 on the next frame, then flip to the left side every two frames, shrinking to 1 before ending.

## Alternatives

Impulse-driven camera shake, which moves the camera from events with envelopes and distance falloff rather than shifting a 2D play field. Slow motion instead of a full freeze, for hits that should feel heavy without stopping. Knockback and hit sparks as separate feedback that can be combined with hit-stop.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
