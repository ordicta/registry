---
id: gameplay.radial-menu-slow-motion
title: "Radial selection menu that slows the world"
summary: "Hold a button to open a ring of choices around the character while the world runs in slow motion, aim with a stick, pointer or keys, and release to pick; the simulation advances only on some steps, in proportion to the time scale."
domain: gameplay
tags:
  - radial-menu
  - slow-motion
  - time-scale
  - ui
  - input
  - discovered-via-game-dna
status: draft
diagram:
  file: radial-menu-slow-motion.svg
  alt: "Outline of Radial selection menu that slows the world. Left: the 6 steps of the implementation sequence in order, from \"Queue input events and apply them at the start of each step\" to \"Accumulate the time scale each step and run the world only when it reaches 1\". Right: the implementation it describes: Game DNA radial menu with slow motion module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/radial-slowmo/module/radial-slowmo.js
    lines:
      - 527
      - 567
    sha256: 736541b16778f23e3754fc393efe7dac86822fd021c55faaf4d060e2e812499c
    licence: MIT
    note: "Step: applies queued input, springs the ring open or closed, eases the time scale toward the slow value, and uses an accumulator to decide whether the world runs this step."
implementations:
  - id: lucemia-game-dna-radial-slowmo
    variant: "Game DNA radial menu with slow motion module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module for a ring of four to eight slots opened by holding a key, mouse button, touch or long press. It handles highlighting, empty or disabled slots, confirm and cancel, places the ring so it stays on screen and clear of the HUD, dims and desaturates the scene behind it, and reports each step whether the world should advance."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/radial-slowmo/module/radial-slowmo.js
        lines:
          - 418
          - 445
        sha256: 5686c62daf03a1107541c44620900aef44cc85416af3ee620a9be26929ad00e5
        licence: MIT
        note: "Press and open: a press waits for the hold time before the ring opens."
related:
  - gameplay.input-rebinding
  - tooling.fixed-timestep
  - animation.critically-damped-spring
  - ui.immediate-mode-ui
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

A real-time game with a fixed step where the player sometimes needs to choose an item, weapon or ability without pausing completely. The game supplies a list of slots, each with a label, icon and optional count, and an anchor point, usually the player. Input can come from keyboard, mouse, gamepad or touch. The menu returns the chosen slot and tells the game whether to run the world.

## Reference mechanism

Slowing time while a choice is open gives the player a moment to think without breaking the flow of action. In the Game DNA module, pressing the menu button starts a short hold timer; if the button is still held after the hold time, the ring opens. A quick tap can be used by the game for something else.

While the ring is open the world time scale eases toward a slow value, 0.2 by default, and eases back to 1 while the ring closes. Each step the module adds the current time scale to an accumulator. When the accumulator reaches 1 the world runs for that step and 1 is subtracted; otherwise the step is skipped. At a scale of 0.2 the world therefore runs on one step in five. At full speed the accumulator is reset and every step runs. The step returns whether the world should run, so the game puts its simulation behind that answer.

The ring has four to eight slots spaced evenly, starting at the top. Aiming highlights the slot whose direction best matches the pointer, stick or keys. The ring opens and closes with a spring, and the highlighted slot grows with its own spring. The ring centre follows the anchor but is kept inside the screen and away from HUD bands; if there is no room above the anchor it moves below. Behind the ring the scene is dimmed and desaturated, clipped so the HUD stays readable. Releasing confirms the highlighted slot unless it is empty or disabled; a cancel input closes the ring without changing the equipped slot. Reduced motion makes the ring and time scale change instantly.

## Data contract

Slots: id, label, icon, count, disabled. Anchor: screen position. Input events: press, release, aim, pointer, pick, cancel. Parameters: slow-motion scale, hold time, slot count, touch mode, reduced motion. State: phase (idle, pending, open, closing), open amount, time scale, accumulator, highlighted slot, equipped slot. Step out: true if the world runs this step. Events out: open, confirm with slot, cancel, close.

## Implementation sequence

1. Queue input events and apply them at the start of each step.
2. On press, enter a pending phase; open the ring when the hold time passes.
3. Lay out slots on a ring around the anchor, clamped inside the view.
4. Highlight the slot matching the aim direction.
5. Ease the time scale toward the slow value while open and back to 1 while closing.
6. Accumulate the time scale each step and run the world only when it reaches 1.
7. On release, confirm a usable highlighted slot or cancel; spring the ring closed.

## Pitfalls and failure modes

Scaling delta time instead of skipping steps changes physics behaviour in games tuned for a fixed step. Letting the menu's own animation slow down with the world makes it feel sluggish; animate it in real time. Opening on a tap steals inputs meant for other actions. Confirming an empty slot equips nothing useful. Drawing the dim layer over the HUD hides information.

## Performance notes

The menu costs little per step. Desaturating the backdrop can be done with a canvas filter or by drawing a translucent layer. No timings were taken for this card.

## Test vectors

Worked from the cited step on 14 Dec 2026 with a slow scale of 0.2. Once the scale has settled at 0.2, the accumulator reaches 1 after five steps, so the world runs once every five steps. When the ring closes and the scale returns to 1, every step runs and the accumulator is cleared. At a scale of 0.5 the world runs every second step.

## Alternatives

A full pause menu, which stops the world completely. Slow motion without a menu, for dramatic moments. Cycling through items with a single button.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
