---
id: gameplay.wanted-level
title: Wanted level driven by witnesses, sight lines and a search area
summary: Raise a wanted level only when a crime is actually witnessed, keep police aware of the player through a few sight-line raycasts per check, and clear the level when the player stays unseen outside a search circle for long enough.
domain: gameplay
tags:
  - wanted-level
  - police
  - open-world
  - stealth
  - state-machine
  - discovered-via-blueprintbin
status: draft
diagram:
  file: wanted-level.svg
  alt: 'Outline of Wanted level driven by witnesses, sight lines and a search area. Left: the 6 steps of the implementation sequence in order, from "Emit crimes and collisions as events and translate them in one subscriber" to "Clear the level when evasion reaches its threshold, and spawn police out of view while it lasts". Right: the implementation it describes: Leonida wanted system (bridge-mind/leonida). Bottom: the main cost note.'
references:
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/wanted/crimes.ts
    lines:
      - 19
      - 47
    sha256: 2a4c33423c463c5b4a7527af566d435e51616f703d5b272223a251e804e13509
    licence: MIT
    note: subscribeCrimes in crimes.ts
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/wanted/crimes.ts
    lines:
      - 50
      - 72
    sha256: 904a3217baa61e3699ecd4f14173f71afe83b29d21c0ee35cc2ffa42955f6a96
    licence: MIT
    note: witnessesOf in crimes.ts
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/wanted/vision.ts
    lines:
      - 67
      - 90
    sha256: 0d5091cc8fb5ae461453d559aac48653f49d545c5a03101000b0efd5387122eb
    licence: MIT
    note: canSee in vision.ts
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/wanted/machine.ts
    lines:
      - 43
      - 71
    sha256: 2ac342efae5032b7ad1b30eb0dd5f84159feac0f4d14aae606f1245abfcbf995
    licence: MIT
    note: evasionSeconds in machine.ts
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/wanted/machine.ts
    lines:
      - 75
      - 112
    sha256: 7d11d63ab3d3cd8a5c92c72da6c79e6efe21f6252d2063f9dd0b6a704b209652
    licence: MIT
    note: tick in machine.ts
  - kind: code
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    path: src/systems/police/dispatch.ts
    lines:
      - 53
      - 77
    sha256: 2275c146c692af6516a977167423b94da3937f35082e627b32af5b7f15b7c74a
    licence: MIT
    note: findSpawnPoint in dispatch.ts
implementations:
  - id: bridge-mind-leonida
    variant: Leonida wanted system
    repo: bridge-mind/leonida
    commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
    tech: TypeScript
    licence: MIT
    summary: Leonida turns game events into crimes, asks a 2D pedestrian hash for live cops or civilians within a radius that grows for loud crimes and rejects witnesses on another floor, checks police sight with a few rays per interval, and runs a machine with heat, a search centre and radius, per-crime cooldowns, hot scenes and an evasion time that grows with the level.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/crimes.ts
        lines:
          - 19
          - 47
        sha256: 2a4c33423c463c5b4a7527af566d435e51616f703d5b272223a251e804e13509
        licence: MIT
        note: subscribeCrimes in crimes.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/crimes.ts
        lines:
          - 50
          - 72
        sha256: 904a3217baa61e3699ecd4f14173f71afe83b29d21c0ee35cc2ffa42955f6a96
        licence: MIT
        note: witnessesOf in crimes.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/vision.ts
        lines:
          - 27
          - 65
        sha256: 31629cef97482fbf9b17a451b19ba54d82d362144268eaae127598ce672368dc
        licence: MIT
        note: markSeen in vision.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/vision.ts
        lines:
          - 67
          - 90
        sha256: 0d5091cc8fb5ae461453d559aac48653f49d545c5a03101000b0efd5387122eb
        licence: MIT
        note: canSee in vision.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 43
          - 71
        sha256: 2ac342efae5032b7ad1b30eb0dd5f84159feac0f4d14aae606f1245abfcbf995
        licence: MIT
        note: evasionSeconds in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 75
          - 112
        sha256: 7d11d63ab3d3cd8a5c92c72da6c79e6efe21f6252d2063f9dd0b6a704b209652
        licence: MIT
        note: tick in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 140
          - 173
        sha256: efd931aa5e00025176b67a7eda2ae831db397c1314b24637ca3aac5b545817e8
        licence: MIT
        note: reportCrime in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 176
          - 219
        sha256: db221a0ff6149d653d1792312bf2bdcdf508bb480cd4dd67e11ed062177643b4
        licence: MIT
        note: reportedByPhone in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 221
          - 237
        sha256: 606f2c28b60098ab69654e26de39f5b581ea335d1dbd88c96899180556824bb2
        licence: MIT
        note: clear in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 241
          - 291
        sha256: cfbb56052cc75ebf7bfae9423204f40b36bb6a96e732c2653d17e54553276cba
        licence: MIT
        note: updateHotScenes in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/wanted/machine.ts
        lines:
          - 295
          - 313
        sha256: 0008ea06924b84a72bc3b95bec5ad6ca3ebf3968c37e7004e0a1fd3bcab31113
        licence: MIT
        note: distance2 in machine.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/police/dispatch.ts
        lines:
          - 53
          - 77
        sha256: 2275c146c692af6516a977167423b94da3937f35082e627b32af5b7f15b7c74a
        licence: MIT
        note: findSpawnPoint in dispatch.ts
      - kind: code
        repo: bridge-mind/leonida
        commit: c09af18f0a19145930cfb7654498c3ae5e9cba91
        path: src/systems/police/dispatch.ts
        lines:
          - 79
          - 134
        sha256: 88d9b17ab11c82f439592630a921b90a71b7e43a9bd4d81c863ced9ec937f11d
        licence: MIT
        note: spawnCruiser in dispatch.ts
related:
  - ai.monster-senses
  - physics.spatial-hash-grid
  - ai.behaviour-trees
  - physics.traffic-collision-handoff
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Police and civilian AI behaviour beyond what witnesses report. The wanted level reads sight checks and crime events."
  - "The crime events' sources (combat, driving), which only report crimes to the sink."
---

## Inputs and assumptions

A game event bus (crimes, damage, vehicle collisions, phone reports), a spatial query over pedestrians, physics raycasts, the player position, and tuning numbers: witness radii, maximum floor gap, sight ranges, check interval, rays per check and evasion times.

## Reference mechanism

Crimes are not handled where they happen; a subscriber listens to the event bus. Crimes by the player or a companion are passed on with their position and whether they were loud. A pedestrian phoning in a crime becomes a report. A collision above an impulse threshold between the player's vehicle and a police car or officer becomes a crime against police. Before a crime counts, the system looks for witnesses: first live cops within a radius, bigger for loud crimes such as gunfire, and only if none saw it, civilians within their own radius. Because the pedestrian hash is two-dimensional, any witness more than a set height away from the crime is ignored, so a shot inside a shop is not seen from the street below. A cop who saw it escalates immediately; a civilian may phone it in instead, which is slower and less precise. Once the player is wanted, police vision runs at a fixed interval rather than every frame. It collects cops in range and casts at most a few rays per check, rotating through the list, from each cop's eye height (higher for a cruiser) to the player's chest or vehicle. Very close cops see the player without a ray, and a ray blocked only by the cop's own cruiser still counts as a clear view. A hit records the time, and the player counts as seen for a short window after it. The wanted machine keeps the level, a state, heat, the last seen position, a search centre and radius and accumulated evasion time. Being seen or committing another crime resets evasion and moves the search centre; staying unseen outside the circle accumulates evasion, and when it reaches a base time plus an amount per level the level clears. Cooldowns per crime type stop one repeated action from stacking levels, and dispatch finds spawn points out of view to bring cruisers in.

## Data contract

CrimeSink: crime(type, position, loud), phoneReport(position). witnessesOf(position, loud) -> { copSaw, civilianSaw }. Vision: update(dt, now, playerPos), seen(now) = now - lastHitAt <= seenWindow. Machine: level, state, heat, searchCenter, searchRadius, lastSeenPos, evasion; evasionSeconds = base + perLevel x level.

## Implementation sequence

1. Emit crimes and collisions as events and translate them in one subscriber.
2. For each crime query cops, then civilians, within radii that depend on loudness, and drop witnesses on other floors.
3. Escalate on a police witness; queue a delayed phone report on a civilian one.
4. While wanted, run police sight checks at an interval with a capped number of rays.
5. Track last seen position and a search circle; accumulate evasion while unseen outside it.
6. Clear the level when evasion reaches its threshold, and spawn police out of view while it lasts.

## Pitfalls and failure modes

Raising the level on every crime regardless of witnesses feels unfair and makes stealth pointless. A 2D witness query without a height check lets people see through floors. Casting a ray from every cop every frame is expensive in crowded scenes. Treating the cop's own car as an obstacle makes officers blind when they sit in it.

## Performance notes

Witness checks run only when a crime happens; sight checks cost a few rays per interval regardless of how many police there are. No numbers were measured for this card.

## Test vectors

A loud crime with a cop 40 m away and a loud radius of 60 m is seen by police. A crime witnessed only by a civilian on a floor 6 m above, with a 3 m maximum gap, is not witnessed. With base 20 s and 10 s per level, level 3 needs 50 s of evasion.

## Alternatives

A simple heat value that decays over time is easier but ignores line of sight. Full perception systems with hearing and memory per officer give richer chases at higher cost. Scripted chases with fixed escape points suit linear games.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: bridge-mind/leonida (MIT), read at the pinned commits above. This card is the registry's own description of that code.
