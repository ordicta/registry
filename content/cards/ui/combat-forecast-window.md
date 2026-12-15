---
id: ui.combat-forecast-window
title: "Combat forecast window before an attack"
summary: "Before an attack is confirmed, show both units' health now and after it, the damage, hit and critical odds, and any counter-attack, using the game's own combat rules, placed clear of the units."
domain: ui
tags:
  - combat-forecast
  - tactics
  - preview
  - hud
  - turn-based
  - discovered-via-game-dna
status: draft
diagram:
  file: combat-forecast-window.svg
  alt: "Outline of Combat forecast window before an attack. Left: the 6 steps of the implementation sequence in order, from \"When the player is aiming before confirming, ask the game's combat rules for the outcome of this attack and any counter\" to \"Animate opening, sliding and closing\". Right: the implementation it describes: Game DNA combat forecast window module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    path: "elements/combat-forecast/module/combat-forecast.js"
    lines: [240, 257]
    sha256: 3450546583120ab315f4af3a0386a3bf8fbe4ea22395f5a4eaf7caae146539b2
    licence: MIT
    note: "Reading the forecast data for both sides: damage, hit, critical, number of strikes and the counter."
implementations:
  - id: lucemia-game-dna-combat-forecast
    variant: "Game DNA combat forecast window module"
    repo: lucemia/game-dna
    commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that draws the forecast window: attacker and target in team-coloured halves, health bars with the predicted loss blinking, damage with a double-strike badge, hit and critical rows, the counter or a dash, and advantage arrows. It only displays the game's numbers, flashes changed values, and tries positions in turn until it hides neither unit nor the cursor."
    discovered_via:
      name: "Game DNA"
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 02dce0d267e469baeee9c14b07472ffb0e974f8b
        path: "elements/combat-forecast/module/combat-forecast.js"
        lines: [289, 320]
        sha256: ab6c8ff160e82b5bc746361406d36b5a0ba1bb13424c0a070e09016876dcbf89
        licence: MIT
        note: "Placement in tiers: never over the two units, the cursor or HUD rectangles; other units avoided when possible; decoration only costs a little."
related:
  - gameplay.grid-movement-and-attack-range
  - gameplay.deck-building-card-battle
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

A turn-based or tactics battle where the player picks a target before confirming. The game computes the expected outcome with the same rules the attack will use: damage, hit chance, critical chance, number of strikes, and whether and how the target strikes back. The module receives those numbers plus each unit's name, side, health and screen rectangle, the cursor rectangle and HUD rectangles.

## Reference mechanism

The forecast is a display, not a rules engine. The game supplies a record with damage, hit, critical, strike count and advantage for the attacker, and the same for the counter when the target can strike back. If the game's damage includes a random bonus, it can pass a range. Fields the game does not have are left out rather than invented, so the preview always matches the attack.

The window has two halves coloured by team, with the attacker on one side and the target on the other and labels down a centre spine. Each half shows health now and health after, with a bar where the predicted loss blinks. Damage is shown with a badge when the unit strikes twice, followed by hit and critical chances, and the counter row or a dash when there is no counter. Advantage arrows mark favourable matchups, and a weapon row names what is used.

While the window is open, moving to another target updates the values, and changed values flash. Opening and moving are animated.

Placement is scored in tiers. The window must never cover the attacker, the target, the cursor or HUD rectangles without an id. It avoids covering other units when any spot allows it, and decorative rectangles only add a small cost. It stays where it is while it touches nothing.

## Data contract

Inputs: attacker and target ids, sides, names, health, screen rectangles; forecast record with damage, hit, critical, hits, advantage and optional counter record; cursor and HUD rectangles. State: open or closed, current position, animation timers, previous values for flashing. Output: the drawn window.

## Implementation sequence

1. When the player is aiming before confirming, ask the game's combat rules for the outcome of this attack and any counter.
2. Show the window with that record; hide it otherwise.
3. Lay out both sides, each showing health before and after the attack, the damage, the odds to hit and to crit, any retaliation and who has the advantage.
4. Flash values that changed since the last update.
5. Collect rectangles to avoid and place the window in tiers, keeping its spot while it is clear.
6. Animate opening, sliding and closing.

## Pitfalls and failure modes

Computing the preview with a separate formula from the attack makes the forecast disagree with the result. Showing a counter for a target that cannot reach back misleads the player. Covering the target or cursor hides what is being aimed at. Leaving out the predicted health after the attack forces the player to do the arithmetic.

## Performance notes

The window draws a fixed number of text rows and bars each frame, and placement tests a small set of candidate spots against a small set of rectangles. No timings were taken for this card.

## Test vectors

None yet. A useful check: a target with 20 health hit for 7 should show 20 to 13, and if it counters for 4 the attacker's health should show its own predicted loss.

## Alternatives

Showing only the hit chance above the target. A battle scene preview that plays the exchange. Highlighting expected damage on the target's health bar in the world.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
