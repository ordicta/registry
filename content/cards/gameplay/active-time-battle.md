---
id: gameplay.active-time-battle
title: "Active-time battle with gauges and a shared action queue"
summary: "Run a battle where every combatant charges a gauge as time passes, faster when the unit is quicker, heroes wait in a ready list for the player's command, enemies queue their chosen action, and queued actions play one at a time."
domain: gameplay
tags:
  - active-time-battle
  - turn-order
  - combat
  - real-time
  - jrpg
  - discovered-via-game-dna
status: draft
diagram:
  file: active-time-battle.svg
  alt: "Outline of Active-time battle with gauges and a shared action queue. Left: the 6 steps of the implementation sequence in order, from \"Give each combatant a gauge and a seeded random start\" to \"Remove the dead from queues and end the battle when one side is gone\". Right: the implementation it describes: Game DNA active-time gauge battle module (lucemia/game-dna). Bottom: the main cost note."
references:
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/active-time-battle/module/active-time-battle.js
    lines:
      - 66
      - 67
    sha256: fda2977d8f02fb14e5d55d6408231037f3cd3de1e9cb8455bd9da9f5d6918971
    licence: MIT
    note: "Gauge rate per tick from speed, a global speed multiplier and haste or slow, and whether the clock runs while a menu is open."
  - kind: code
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    path: elements/active-time-battle/module/active-time-battle.js
    lines:
      - 100
      - 124
    sha256: df80e98898bdd8e45a9d95ec06719b36fed9152ebd1cda260342100dd31c0429
    licence: MIT
    note: "One tick: remove the dead, fill gauges, ready heroes or queue enemy actions, start the next queued action, and open the menu for the first ready hero."
implementations:
  - id: lucemia-game-dna-active-time-battle
    variant: "Game DNA active-time gauge battle module"
    repo: lucemia/game-dna
    commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
    tech: "JavaScript, Canvas 2D"
    licence: MIT
    summary: "A dependency-free browser module that owns the battle clock, gauges, ready list and action queue, and calls back into the game to choose enemy actions, play an action until it reports completion, and open menus. It supports an active mode where time keeps running while a menu is open and a wait mode where it stops, and draws gauges for the party and enemies."
    discovered_via:
      name: Game DNA
      url: https://game-dna.pages.dev/site/preview/
    references:
      - kind: code
        repo: lucemia/game-dna
        commit: 5d8cd9441ec2fccda6d018175756433f0ccda1c7
        path: elements/active-time-battle/module/active-time-battle.js
        lines:
          - 87
          - 99
        sha256: b800311ba1b99431a763c2ff5b8bed6bb631fb849b043a6369df55e27873652e
        licence: MIT
        note: "Starting the next queued action: skip dead actors, retarget if the target died, and wait for the game to signal that the action finished."
related:
  - gameplay.energy-turn-system
  - gameplay.effects-and-attributes
  - gameplay.deck-building-card-battle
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

A battle between a party and enemies, each with a speed stat and health. The game owns damage, animations and menus. It gives the scheduler callbacks to check whether a combatant is alive, choose an enemy action, play an action and report when it is done, and open a menu when a hero is ready. The scheduler advances in fixed ticks of 1/60 s.

## Reference mechanism

Active-time battle mixes turns with real time. Instead of a fixed turn order, each combatant has a gauge that fills continuously; whoever fills first acts. In the Game DNA module the gauge runs from 0 to 1. Each tick a charging combatant adds (speed + 20) times a global speed multiplier times a status factor, divided by 9000. Haste multiplies by 1.5 and slow by 0.5. At the start each gauge is set to a seeded random fraction between 0 and 0.55, so combatants do not all become ready together.

When a hero's gauge fills, the hero becomes ready and joins a first-in, first-out ready list. When an enemy's gauge fills, the game chooses its action and the action joins a shared action queue; if no action is returned the enemy's gauge resets. The queue plays one action at a time. The next action starts when nothing is playing: dead actors are skipped, and if the target has died the action is retargeted to another living member of that side, or dropped if none remain. The game plays the action and calls back when it finishes; the actor then returns to charging with an empty gauge. Defend takes effect immediately.

Under the active setting, time keeps running while a menu is open, so foes go on charging their gauges and taking turns as the player decides. In wait mode the clock stops while a menu is open. When no menu is open and heroes are ready, the first hero in the ready list gets the menu. Dead combatants are removed from the ready list and the queue, and a menu open for a hero who dies is closed. The battle ends when one side has no living members.

## Data contract

Combatant: id, side, speed, gauge, state (charge, ready, queued, acting, dead), status and its end tick. Parameters: mode (active or wait), speed multiplier, starting spread. Queues: ready heroes in order, actions with actor, target and kind. Callbacks: is alive, hero ready, enemy action choice, perform action with completion callback, battle end. Output: gauges and states for drawing, ticks until a gauge fills.

## Implementation sequence

1. Give each combatant a gauge and a seeded random start.
2. Each tick, increase charging gauges by the speed-based rate.
3. When a hero fills, add it to the ready list; when an enemy fills, queue its chosen action.
4. Play queued actions one at a time, waiting for each to finish, skipping dead actors and retargeting dead targets.
5. Open the menu for the first ready hero when no menu is open; in wait mode stop the clock while it is open.
6. Remove the dead from queues and end the battle when one side is gone.
7. Draw gauges for party members and enemies.

## Pitfalls and failure modes

Letting several actions play at once makes animations and damage overlap confusingly. Failing to retarget when the target died wastes an action or hits a corpse. Leaving dead actors in the ready list opens menus for them. Seeding all gauges at zero makes the first round feel simultaneous. Forgetting to reset the gauge after acting lets an actor act twice.

## Performance notes

Each tick touches every combatant once, so the cost is trivial. Animation time, not scheduling, sets the pace. No timings were taken for this card.

## Test vectors

Worked from the cited rate on 14 Dec 2026. A combatant with speed 20 and no status gains 40 / 9000 per tick, so it fills in 225 ticks, 3.75 s at 60 Hz. With haste it fills in 150 ticks; with slow, 450 ticks. A speed 40 combatant gains 60 / 9000 per tick and fills in 150 ticks.

## Alternatives

Energy-based turn scheduling, where actors bank energy in discrete game ticks and take turns strictly in order. Classic round-based turns with a fixed order by speed. Fully real-time combat with cooldowns.

## Credits

Technique discovered via Game DNA (https://game-dna.pages.dev/site/preview/), MIT. The source is the upstream code: lucemia/game-dna (MIT), read at the pinned commit above. This card is the registry's own description of that code.
