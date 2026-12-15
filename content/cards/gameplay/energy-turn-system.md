---
id: gameplay.energy-turn-system
title: Energy-based turn scheduling
summary: "Let fast and slow creatures share one turn loop: each actor banks energy every game tick at a rate set by its speed and acts once it has saved enough."
domain: gameplay
tags:
  - turn-based
  - roguelike
  - scheduling
  - speed
  - discovered-via-blueprintbin
status: draft
diagram:
  file: energy-turn-system.svg
  alt: 'Outline of Energy-based turn scheduling. Left: the 6 steps of the implementation sequence in order, from "Pick an action cost and a gain table indexed by speed" to "On turn end, subtract the action cost and update timed conditions". Right: the implementation it describes: Hauberk energy table (munificent/hauberk). Bottom: the main cost note.'
references:
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/energy.dart
    lines:
      - 4
      - 43
    sha256: c5e65482d779a4df968ace07d2311f7f5c19aa2706df84aac5aee091f3ee175d
    licence: NOASSERTION
    note: gains in energy.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/actor.dart
    lines:
      - 13
      - 16
    sha256: e83dde6f18d3f6a4947823eb7c9e6a7bf8f6434eabdd2911218d311c19f6f51b
    licence: NOASSERTION
    note: energy in actor.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/actor.dart
    lines:
      - 61
      - 78
    sha256: 4bf19d59a3207b3a52465b188a2934b6f8ac169842c035af7d0de1e854fcdf6d
    licence: NOASSERTION
    note: speed in actor.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/actor.dart
    lines:
      - 131
      - 137
    sha256: 66f5404332d8e15a9e8e24c80549bc0044822aea0930ec39b1d8905beacc0407
    licence: NOASSERTION
    note: getAction in actor.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/actor.dart
    lines:
      - 238
      - 262
    sha256: 1aa103f4d50a361dc0d9516e79fa30a0f5a6a1e36605b331fd43bd66de227c54
    licence: NOASSERTION
    note: finishTurn in actor.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/game.dart
    lines:
      - 19
      - 61
    sha256: 583aa6f43fda9b92ea2dd81972616fdd1642bd710c0b7d3da7f4722799ad7d46
    licence: NOASSERTION
    note: _substanceUpdateOrder in game.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/game.dart
    lines:
      - 80
      - 135
    sha256: 40059022e6433dffb50f19b5a4fd99168556907f3fe9a6fae5c1116c756853d7
    licence: NOASSERTION
    note: update in game.dart
  - kind: code
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    path: lib/src/engine/core/game.dart
    lines:
      - 137
      - 196
    sha256: fed25d80449d23ac12d307e1a7831fa52b89639ec7afec35f80d8295294ba569
    licence: NOASSERTION
    note: _makeResult in game.dart
implementations:
  - id: munificent-hauberk
    variant: Hauberk energy table
    repo: munificent/hauberk
    commit: 6c5c684c91082742857972f5c93607d52c189929
    tech: DART
    licence: NOASSERTION
    summary: Bob Nystrom's roguelike gives every actor an energy meter, a speed-indexed table of energy gained per tick and a fixed action cost; the game loop walks the actors in order and stops to wait whenever the hero is ready but has no command.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/energy.dart
        lines:
          - 4
          - 43
        sha256: c5e65482d779a4df968ace07d2311f7f5c19aa2706df84aac5aee091f3ee175d
        licence: NOASSERTION
        note: gains in energy.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/actor.dart
        lines:
          - 13
          - 16
        sha256: e83dde6f18d3f6a4947823eb7c9e6a7bf8f6434eabdd2911218d311c19f6f51b
        licence: NOASSERTION
        note: energy in actor.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/actor.dart
        lines:
          - 61
          - 78
        sha256: 4bf19d59a3207b3a52465b188a2934b6f8ac169842c035af7d0de1e854fcdf6d
        licence: NOASSERTION
        note: speed in actor.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/actor.dart
        lines:
          - 131
          - 137
        sha256: 66f5404332d8e15a9e8e24c80549bc0044822aea0930ec39b1d8905beacc0407
        licence: NOASSERTION
        note: getAction in actor.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/actor.dart
        lines:
          - 238
          - 262
        sha256: 1aa103f4d50a361dc0d9516e79fa30a0f5a6a1e36605b331fd43bd66de227c54
        licence: NOASSERTION
        note: finishTurn in actor.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/game.dart
        lines:
          - 19
          - 61
        sha256: 583aa6f43fda9b92ea2dd81972616fdd1642bd710c0b7d3da7f4722799ad7d46
        licence: NOASSERTION
        note: _substanceUpdateOrder in game.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/game.dart
        lines:
          - 80
          - 135
        sha256: 40059022e6433dffb50f19b5a4fd99168556907f3fe9a6fae5c1116c756853d7
        licence: NOASSERTION
        note: update in game.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/game.dart
        lines:
          - 137
          - 196
        sha256: fed25d80449d23ac12d307e1a7831fa52b89639ec7afec35f80d8295294ba569
        licence: NOASSERTION
        note: _makeResult in game.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/game.dart
        lines:
          - 211
          - 226
        sha256: 19b5b124d22fd75145e701acc0f98d6fe182f084f03ebb2896325bc6212143f6
        licence: NOASSERTION
        note: _updateSubstances in game.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/core/game.dart
        lines:
          - 247
          - 264
        sha256: 01e87c3478998703e11a3df1c84da022f2c416a07f037046d016d906ec364d3e
        licence: NOASSERTION
        note: ProgressUpdateResult in game.dart
      - kind: code
        repo: munificent/hauberk
        commit: 6c5c684c91082742857972f5c93607d52c189929
        path: lib/src/engine/action/action.dart
        lines:
          - 144
          - 179
        sha256: 301fde08457459b1c135091249c63db9dac3f2c524ffa9333f35565d8ce57653
        licence: NOASSERTION
        note: ActionResult in action.dart
related:
  - tooling.fixed-timestep
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The actions' own game logic. The scheduler only decides whose turn it is."
  - "Rendering and animation timing, which play out actions after they are taken."
---

## Inputs and assumptions

A list of actors (the player and monsters) in a fixed order, each with a speed that conditions can raise or lower. An action system where an action can succeed, fail, or hand off to a replacement action. A user interface that can be asked for the player's next command.

## Reference mechanism

Hauberk stores an integer energy value on every actor. Speed is an index into a 13-entry table: index 6 is normal speed and gains 60 energy per tick; the slowest entry gains 15 and the fastest 240. Taking a turn costs a flat 240, so a normal-speed actor acts every fourth tick and a double-speed actor (120 per tick) every second tick. An actor's speed is its base speed plus the intensity of its haste condition minus the intensity of its cold condition.

The game's update loop first drains a queue of pending actions. When an action fails but names an alternative (walking into a closed door becomes opening it), the alternative replaces it and runs at once; reactions raised by an action run before the next queued action. When the queue is empty, the loop looks at the current actor. If it already has enough energy, or gains enough this tick, it asks the actor for an action; if that actor is the hero and no command is waiting, update returns a "waiting" result so the UI can collect input. Otherwise the loop advances to the next actor. Finishing a turn spends the energy and ticks the actor's conditions. Speed-independent world processes (spreading fire and gas in Hauberk) keep their own energy meter at normal speed and run once each time the turn order wraps around to the hero.

## Data contract

Per actor: energy (integer), speed index 0 to 12, a needsInput flag, getAction() returning an action bound to the actor. Constants: action cost 240 and the gain table. Update returns either Waiting (nothing advanced, input needed) or Progress with the list of events produced, which the UI animates.

## Implementation sequence

1. Pick an action cost and a gain table indexed by speed; integer energy keeps the schedule exactly reproducible.
2. Give every actor an energy counter and a derived speed that folds in buffs and debuffs.
3. Write the update loop: run queued actions to completion, following alternatives and reactions, before touching the schedule.
4. With an empty queue, take the current actor: act if it has or gains enough energy, otherwise advance to the next actor.
5. Return to the UI when the hero is ready but has no command, without consuming anything.
6. On turn end, subtract the action cost and update timed conditions.
7. Drive world simulations that should not depend on any creature's speed from their own normal-speed meter, triggered once per lap of the turn order.

## Pitfalls and failure modes

Returning control to the UI while an action is half processed leaves events out of order; Hauberk only returns between whole actions. Speeds outside the table range need clamping. Spending energy on a failed action (bumping a wall) feels unfair, which is why actions report whether energy should be consumed. Updating cellular world effects in a fixed scan order shows visible sweeps; Hauberk shuffles the cell order and processes one cell's action at a time so it fits the action queue.

## Performance notes

Each tick touches one actor and the cost is a table lookup and an add, so scheduling is negligible next to AI and pathfinding. A long run of ticks where nobody can act (everyone slow) loops without doing work; it terminates because some actor always gains energy. No measured numbers were taken for this card.

## Test vectors

Action cost 240. Normal speed (gain 60): acts on ticks 4, 8, 12. Double speed (gain 120): acts on ticks 2, 4, 6. Quarter speed (gain 15): acts every 16 ticks. Haste intensity 1 on a normal-speed actor moves it to speed index 7 (gain 80), so it acts on ticks 3, 6, 9 (energy 240 reached on tick 3).

## Alternatives

A priority queue keyed by next-action time (common in roguelikes such as those built on time-based schedulers) handles arbitrary speeds without a table. Simultaneous turns, where everyone moves at once, suit tactics games. Real-time with pause suits larger battles.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: munificent/hauberk (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
