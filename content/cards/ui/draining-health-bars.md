---
id: ui.draining-health-bars
title: "Health bars with a delayed loss segment"
summary: "Drop a health bar to its new value at once but keep a coloured segment showing the recent loss, hold it briefly, then let it drain, merging rapid hits into one segment and showing healing as a growing segment before the fill catches up."
domain: ui
tags:
  - health-bar
  - hud
  - combat-feedback
  - ui-animation
  - game-feel
  - discovered-via-game-dna
status: draft
diagram:
  file: draining-health-bars.svg
  alt: "Outline of Health bars with a delayed loss segment. Left: the 6 steps of the implementation sequence in order, from \"Store true health, fill, loss top and gain top for each bar\" to \"Pulse the bar below the low-health threshold and roll the number readout\". Right: the implementation it describes: Game DNA draining health bar module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/draining-hp-bar/module/draining-hp-bar.js
    lines:
      - 112
      - 129
    sha256: 2e910064b2bafd55b6b4aa71c5a055d98fc8ae0a1c5d29c45411fb4e71c95103
    licence: MIT
    note: "Damage: the fill drops at once, the trailing segment stays at the top of the damage sequence, and a hit during the hold or drain extends the hold up to a cap."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/draining-hp-bar/module/draining-hp-bar.js
    lines:
      - 153
      - 182
    sha256: 218df7a06fffbed0d7f04061e29ccae8573209c98bd4c058a84b1d35c4451522
    licence: MIT
    note: "Per-frame update: hold countdown, drain toward the current value, and the gain segment that appears before the fill rises."
implementations:
  - id: lucemia-game-dna-draining-hp-bar
    variant: "Game DNA draining health bar module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that tracks any number of bars by id. It keeps the true value, the drawn fill, a loss segment and a gain segment, with separate hold times for damage and healing, drain and fill speeds given as fractions of the maximum per second, a low-health pulse and boss, party and unit styles."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/draining-hp-bar/module/draining-hp-bar.js
        lines:
          - 130
          - 140
        sha256: 9d9670527a58e2a9a28a693b9efbcebe3749afa8b4621c7079db3790b0d4f82f
        licence: MIT
        note: "Healing, and the drain duration, which scales with the fraction of the maximum lost."
related:
  - gameplay.floating-damage-numbers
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
updated: 2026-12-22
leave_alone:
  - "The unit's real health. The bar is told the value and never writes it back."
  - "The game clock. Every timer moves only by the time passed to its update, so a paused game holds the bar still."
---

## Inputs and assumptions

A HUD that draws bars for units, party members or a boss. The game tells the bar each unit's current and maximum health whenever it changes. Time comes from the game clock in milliseconds, so paused games and fixed-time screenshots behave the same. The bar only displays values; it never changes health.

## Reference mechanism

When a bar jumps straight to its new value, a player often misses how much was lost. A delayed segment solves this: the fill shows the true health immediately, while a second colour behind it still shows the health from before the hit and then slides down to meet the fill.

In the Game DNA module each bar stores the true value, the drawn fill, the top of a gain segment and the top of the loss segment. On damage the fill drops to the new value at once. The loss segment is raised to the highest value seen in the current chain of hits, so several hits read as one combined loss. The segment then waits for a hold time, 450 ms by default. A hit that arrives during the hold or the drain restarts the hold, but the total time spent holding in one chain is capped, at 1600 ms by default, so a long stream of small hits cannot keep the segment frozen forever. Once the hold ends the segment drains toward the current value. The drain time is proportional to the fraction of maximum health lost, divided by a drain speed of 0.7 per second, and clamped between a minimum and a maximum.

Healing works the other way round. A gain segment first grows to the new value, holds for about 240 ms, and only then does the fill rise to meet it at 0.9 of the maximum per second. If damage arrives during a heal, the pending gain is cancelled so the bar never shows health above the loss segment. Below a low-health threshold, 25 percent by default, the bar pulses. A numeric readout rolls toward the true value.

## Data contract

Input: bar id, health, maximum, optional snap flag. Parameters: hold, hold cap, drain speed, gain hold, fill speed, low threshold, easing, style. State per bar: true value, fill, gain top, loss top, phase (idle, hold, drain), gain phase, hold time left, chain time, flash time. Output: segment positions as fractions of the bar width, and a recorded curve of values over time for tests.

## Implementation sequence

1. Store true health, fill, loss top and gain top for each bar.
2. On damage, set the fill to the new value, raise the trailing segment's top to the top of the damage sequence, and start or extend the hold within the cap.
3. After the hold, drain the loss top toward the true value over a time proportional to the fraction lost.
4. On healing, grow the gain top to the new value, hold, then raise the fill.
5. Cancel pending gains when damage arrives.
6. Pulse the bar below the low-health threshold and roll the number readout.
7. Draw the segments in order: background, loss segment, gain segment, fill.

## Pitfalls and failure modes

Animating the fill itself down slowly hides the real health and misleads the player. Restarting the hold on every hit without a cap leaves the loss segment stuck during damage over time. Draining at a fixed speed makes small hits linger and big hits vanish too fast, or the reverse; scaling with the fraction lost avoids both. Not cancelling a heal animation when damage lands shows impossible values. Using wall-clock time makes tests flaky.

## Performance notes

Each bar costs a few arithmetic operations per frame and a few rectangles to draw. Hundreds of bars are fine. No timings were taken for this card.

## Test vectors

Worked from the cited module on 14 Dec 2026 with the defaults. A bar at 100 loses 30: the fill shows 70 at once and the loss segment stays at 100 for 450 ms, then drains over 0.3 / 0.7 seconds, about 429 ms. A second hit of 10 during the hold raises nothing above 100 but restarts the hold, as long as the chain has held for less than 1600 ms. Healing from 60 to 80 shows a gain segment up to 80, holds about 240 ms, then fills over about 222 ms.

## Alternatives

A plain bar that snaps to the new value, simplest but harder to read. Damage numbers, which show the exact amount. A segmented bar for games where each point of health is a discrete unit.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
