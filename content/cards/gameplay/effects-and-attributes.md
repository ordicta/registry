---
id: gameplay.effects-and-attributes
title: Gameplay effects that modify stats with durations, stacks and periodic ticks
summary: Keep a base value per stat and a list of active effects, and recompute the current value from the base plus each effect's modifiers in order. Instant effects change the base, timed ones add and remove modifiers, periodic ones fire on a beat
domain: gameplay
tags:
  - gameplay
  - stats
  - buffs
  - attributes
  - effects
  - cooldowns
  - discovered-via-blueprintbin
status: draft
diagram:
  file: effects-and-attributes.svg
  alt: "Outline of Gameplay effects that modify stats with durations, stacks and periodic ticks. Left: the 6 steps of the implementation sequence in order, from \"Store each stat as base and current values with a calculation mode\" to \"On any list change, rebuild each affected attribute's cache from the active effects in order and recompute the current value\". Right: the implementation it describes: Unity ability system effects (No78Vino/gameplay-ability-system-for-unity). Bottom: the main cost note."
references:
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Component/AbilitySystemComponent.cs
    lines:
      - 281
      - 330
    sha256: 200e827d6c80dfeef74f968c1d250e291dde5041c87bc455fea6180a2ad60e7c
    licence: MIT
    note: ApplyModFromInstantGameplayEffect in AbilitySystemComponent.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
    lines:
      - 78
      - 103
    sha256: 2f340097e12ca38d063ca40df39af6e23c3fe09f2723bc6b14cd27dd6deeb4a3
    licence: MIT
    note: AddGameplayEffectSpec in GameplayEffectContainer.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
    lines:
      - 138
      - 197
    sha256: 5f4d33c5ab58fbdaaae5a3b93a89f9dcdf373f298389c3205540d1a62bb5e10b
    licence: MIT
    note: RefreshGameplayEffectState in GameplayEffectContainer.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Effects/GameplayEffectSpec.cs
    lines:
      - 126
      - 163
    sha256: 247bd42c4f6c46e5fdbf96f18605868555a30f6992632d98768e768785bbc713
    licence: MIT
    note: CanRunning in GameplayEffectSpec.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
    lines:
      - 15
      - 63
    sha256: ecd4e11e66bfc1381a180cf7c546ffe94026cec91cc6b9180e4fbb99152faa21
    licence: MIT
    note: RefreshModifierCache in AttributeAggregator.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
    lines:
      - 73
      - 114
    sha256: 1b02fccb7c327d0e8a4d9ef240613faefe64bc86385180a1e8b199a06d72be65
    licence: MIT
    note: CalculateNewValue in AttributeAggregator.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Effects/GameplayEffectPeriodTicker.cs
    lines:
      - 7
      - 57
    sha256: d978a1a53404554cf2145f5314dd9dbf1542f1b87706d8ca1c3ce9bfd391fba4
    licence: MIT
    note: UpdatePeriod in GameplayEffectPeriodTicker.cs
  - kind: code
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    path: Assets/GAS/Runtime/Effects/GameplayEffectPeriodTicker.cs
    lines:
      - 62
      - 97
    sha256: 84605f72e7809aae41f027c2d7c61fab33cb5b73436c9cdac203e462bb6fd333
    licence: MIT
    note: _periodRemaining in GameplayEffectPeriodTicker.cs
implementations:
  - id: no78vino-gameplay-ability-system-for-unity
    variant: Unity ability system effects
    repo: No78Vino/gameplay-ability-system-for-unity
    commit: 801735292820a6de9dd1abbac0e2139025840a61
    tech: C#
    licence: MIT
    summary: A component owns an ability list, an effect list and a set of attributes. Effects are instant, timed or infinite, may stack, carry tags that grant, block or remove other effects, and rebuild each attribute's modifier cache whenever the active list changes.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Component/AbilitySystemComponent.cs
        lines:
          - 243
          - 279
        sha256: 057d232a8997ad7ae6af43af5605e01dd73fc532c76516f87663430463ea6097
        licence: MIT
        note: TryActivateAbility in AbilitySystemComponent.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Component/AbilitySystemComponent.cs
        lines:
          - 281
          - 330
        sha256: 200e827d6c80dfeef74f968c1d250e291dde5041c87bc455fea6180a2ad60e7c
        licence: MIT
        note: ApplyModFromInstantGameplayEffect in AbilitySystemComponent.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
        lines:
          - 19
          - 68
        sha256: df6d30694c8db06c0aec2007b2ecf4fd1d2191d2e5ced3836b06ca1003ff92c6
        licence: MIT
        note: RemoveGameplayEffectWithAnyTags in GameplayEffectContainer.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
        lines:
          - 78
          - 103
        sha256: 2f340097e12ca38d063ca40df39af6e23c3fe09f2723bc6b14cd27dd6deeb4a3
        licence: MIT
        note: AddGameplayEffectSpec in GameplayEffectContainer.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
        lines:
          - 138
          - 197
        sha256: 5f4d33c5ab58fbdaaae5a3b93a89f9dcdf373f298389c3205540d1a62bb5e10b
        licence: MIT
        note: RefreshGameplayEffectState in GameplayEffectContainer.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectContainer.cs
        lines:
          - 244
          - 266
        sha256: 6a49a72a417798863254471b481d44bfeaa75f8c7f98111cd76d40c0dbccf57a
        licence: MIT
        note: Operation_AddNewGameplayEffectSpec in GameplayEffectContainer.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectSpec.cs
        lines:
          - 24
          - 80
        sha256: 314e22f5861c4d2814b93c45bcf64ad1b5601cb23a151773736b5d870e750d0e
        licence: MIT
        note: DurationRemaining in GameplayEffectSpec.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectSpec.cs
        lines:
          - 126
          - 163
        sha256: 247bd42c4f6c46e5fdbf96f18605868555a30f6992632d98768e768785bbc713
        licence: MIT
        note: CanRunning in GameplayEffectSpec.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectSpec.cs
        lines:
          - 233
          - 269
        sha256: 2052f742d7dd1059e0065678335aa231366a3c4c2621038b9108e2e6a69ac3e1
        licence: MIT
        note: TriggerOnExecute in GameplayEffectSpec.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectSpec.cs
        lines:
          - 286
          - 295
        sha256: ad6b85127059f30f29197939d516d7038c37cdba4dfdd64c3a8d3daa7fadb570
        licence: MIT
        note: CaptureAttributesSnapshot in GameplayEffectSpec.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
        lines:
          - 15
          - 63
        sha256: ecd4e11e66bfc1381a180cf7c546ffe94026cec91cc6b9180e4fbb99152faa21
        licence: MIT
        note: RefreshModifierCache in AttributeAggregator.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
        lines:
          - 73
          - 114
        sha256: 1b02fccb7c327d0e8a4d9ef240613faefe64bc86385180a1e8b199a06d72be65
        licence: MIT
        note: CalculateNewValue in AttributeAggregator.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
        lines:
          - 115
          - 170
        sha256: 6aee5fcb433435a2623f95d1d423d95afa1eb42b1eeaf4632f5041d458df53dc
        licence: MIT
        note: hasOverride in AttributeAggregator.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
        lines:
          - 172
          - 210
        sha256: fc9449860ecab5aef4734be1de9440b6793b065c3aa6f9713ab9101ae5b92d71
        licence: MIT
        note: UpdateCurrentValueWhenBaseValueIsDirty in AttributeAggregator.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Attribute/AttributeAggregator.cs
        lines:
          - 212
          - 253
        sha256: d0dd5f384da7e91ba3e287e66d4bde8f4069d2b166544b5071f16de98958e64f
        licence: MIT
        note: OnAttributeChanged in AttributeAggregator.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectPeriodTicker.cs
        lines:
          - 7
          - 57
        sha256: d978a1a53404554cf2145f5314dd9dbf1542f1b87706d8ca1c3ce9bfd391fba4
        licence: MIT
        note: UpdatePeriod in GameplayEffectPeriodTicker.cs
      - kind: code
        repo: No78Vino/gameplay-ability-system-for-unity
        commit: 801735292820a6de9dd1abbac0e2139025840a61
        path: Assets/GAS/Runtime/Effects/GameplayEffectPeriodTicker.cs
        lines:
          - 62
          - 97
        sha256: 84605f72e7809aae41f027c2d7c61fab33cb5b73436c9cdac203e462bb6fd333
        licence: MIT
        note: _periodRemaining in GameplayEffectPeriodTicker.cs
related:
  - gameplay.energy-turn-system
  - gameplay.platformer-game-feel
  - gameplay.wanted-level
  - ai.behaviour-trees
  - engine.frame-budgeted-work
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Base stat values in saved data. Effects change the current value, recomputed from base each time."
  - "Code that reads stats, which keeps reading the current value through the same accessor."
---

## Inputs and assumptions

A game object that owns stats (health, power, speed), a fixed or variable update step that calls one tick per frame, and a way to name effects and tags. Effects are data: a duration policy, a duration, an optional period, a list of modifiers (stat name, operation, magnitude), tag lists, and an optional stacking rule.

## Reference mechanism

Each owner holds three containers: abilities, active effects and attributes. An attribute stores a base value and a current value. Applying an effect first checks that it may be applied to the owner and that the owner is not immune. An instant effect runs once: it removes any active effects named by its remove-tags, then applies each modifier straight to the base value (add, subtract, multiply, divide or override), and it is allowed only on attributes in stacking mode. Timed and infinite effects are added to the active list instead. The effect captures a snapshot of its source and target attributes when it is created so later magnitudes can read the values as they were. Applying marks it as applied, and it becomes active at once if the owner's tags satisfy its requirements; activation records the start time, grants its tags and abilities, and removes effects named by its remove-tags. Any change to the list raises a dirty event. Each attribute listens: it clears its modifier cache, walks the active effects in list order, collects the modifiers that name this attribute, and recomputes the current value. In stacking mode the current value starts at the base and each cached modifier is applied in turn, so the order of application matters. In minimum-only and maximum-only modes only overrides are allowed and the smallest or largest magnitude wins, which suits caps such as a movement-speed limit. A modifier whose magnitude reads another attribute can track it, and a change to that attribute recomputes this one. A change to the base value recomputes too. Periodic effects carry a ticker. Each tick it counts down a period timer; when the timer goes below zero it adds the period back, rather than setting zero, so rounding error does not build up, and fires an instant child effect. On the final step the elapsed overrun is subtracted from the step and a tiny amount is added back so the last boundary still fires. When a timed effect expires, a stacking policy decides what happens: remove it, clear the whole stack, drop one stack and restart the timer, or restart the timer. Cooldowns are effects that grant a tag: asking for a cooldown scans active effects for that tag and reports the longest remaining time, or minus one for an infinite effect.

## Data contract

Attribute { base, current, mode: stacking | minOnly | maxOnly }. Effect { policy: instant | duration | infinite, duration, period, modifiers[{attribute, op: add | sub | mul | div | override, magnitude}], tags: asset, granted, removeEffectsWithTags, requireTags, stacking: { type, limit, expiration } }. current = fold(modifiers in list order, start = base) for stacking, min or max of overrides otherwise. Period: remaining -= dt; while remaining < 0 { remaining += period; fire }. Cooldown(tags) = max remaining over active effects granting any of the tags, or -1 when one is infinite.

## Implementation sequence

1. Store each stat as base and current values with a calculation mode.
2. Define effects as plain data with a duration policy and modifier list.
3. On apply, reject if blocked or immune; snapshot the source and target values.
4. Run instant effects at once against the base value.
5. Add timed effects to the list, apply them, and activate those whose tag requirements pass.
6. On any list change, rebuild each affected attribute's cache from the active effects in order and recompute the current value.
7. Tick the list every frame; step each period timer and fire its child effect with the carry-over rule.
8. At expiry, apply the stacking policy, then remove and recompute.
9. Answer cooldown queries from the tags that active effects grant.

## Pitfalls and failure modes

Modifier order changes the answer, so decide whether the list order is the order of application or sort by operation type; (10 + 5) x 1.5 is 22.5 while 10 x 1.5 + 5 is 20. An effect that removes itself on application leaves the list empty and the caller must handle the null result. Using an instant effect on a capped attribute in min or max mode is an error in the reference and should be rejected up front. Tracked magnitudes that depend on each other can loop. Period timers must not be reset to zero or they drift. Removing from the list while iterating needs a copy; the reference copies the list before ticking. Time is read from a global clock in the reference, so pausing and replays need that clock injected.

## Performance notes

A recompute touches only the active effects that name the changed attribute, and recomputes happen on list changes and base changes rather than every frame. Ticking walks every active effect once. Hundreds of effects per owner are fine; thousands of owners with long lists want the list split per attribute. No timings were measured for this card.

## Test vectors

Base 10, add 5 then multiply by 1.5 gives 22.5; the reverse order gives 20. Subtracting 4 after both gives 18.5. When the add and multiply effects expire the value returns to 10 minus 4 = 6. A period of 1 over a duration of 4 fires at 1, 2, 3 and 4 seconds, four times, because of the boundary rule. Minimum mode with overrides 8, 5 and 12 yields 5; with no overrides it yields the base.

## Alternatives

A flat list of timed buffs that each store a multiplier is simpler but cannot express caps, tags or cooldowns. A spreadsheet-like stat pipeline with fixed layers (base, additive, multiplicative, override) removes the order dependence at the cost of expressiveness. An entity-component approach stores each effect as its own component and lets a system sum them. Immediate-mode formulas recompute stats from scratch each frame and are the easiest to keep correct.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: No78Vino/gameplay-ability-system-for-unity (MIT), read at the pinned commits above. This card is the registry's own description of that code.
