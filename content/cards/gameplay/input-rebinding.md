---
id: gameplay.input-rebinding
title: Interactive input rebinding
summary: "Let players rebind a control by pressing the new key or button: listen to all devices, ignore controls that were already held or are noise, pick the strongest candidate, check for conflicts and save the override."
domain: gameplay
tags:
  - input
  - rebinding
  - controls
  - accessibility
  - settings
  - discovered-via-blueprintbin
status: draft
diagram:
  file: input-rebinding.svg
  alt: 'Outline of Interactive input rebinding. Left: the 6 steps of the implementation sequence in order, from "Disable the action, start the rebinding for the chosen binding and show a prompt" to "Re-enable the action, save overrides, and offer a reset that clears them". Right: the implementation it describes: Unity Input System rebinding (Unity-Technologies/InputSystem). Bottom: the main cost note.'
references:
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 2820
      - 2858
    sha256: 5641a2c85eb0924487e1c13296eb8ff6c29a9b7c04fc40f33578e3c8f5a099cb
    licence: NOASSERTION
    note: PerformInteractiveRebinding in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 1545
      - 1565
    sha256: 8a86b83c24bea73c6da75088221edb5ad9315db051565531585d5bcbba5bc375
    licence: NOASSERTION
    note: WithAction in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 1769
      - 1790
    sha256: cb36c84656da81dd340ba75ef80ab84af23f92763f4e407fa9d8044c3576ea8c
    licence: NOASSERTION
    note: WithoutGeneralizingPathOfSelectedControl in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 2735
      - 2766
    sha256: cb6d8b209efbd4e39bd4886ed6a0835e491f5cf7a2acab974ca109f89a36288b
    licence: NOASSERTION
    note: m_StartingActuations in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 542
      - 550
    sha256: bf2244d54300df36f8d14c83f8ce4bb02d070fae30f5344037f699b95f2c9248
    licence: NOASSERTION
    note: newPath in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 577
      - 602
    sha256: 7dc02f5b6b985d2914783da6f46b5d02bfefbc3ec2a2157c9034bea038592911
    licence: NOASSERTION
    note: effectivePath in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 1938
      - 1957
    sha256: e2a27ab18a89db651c40f97381b1664ebe794338d973c0cb845e98606de7d2d0
    licence: NOASSERTION
    note: WithTimeout in InputActionRebindingExtensions.cs
  - kind: code
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
    lines:
      - 1295
      - 1298
    sha256: d07d047aa8ccc450e1b23f3b70adbe5cc60b2246427a82c2c5702b7f894f23e2
    licence: NOASSERTION
    note: LogWarning in InputActionRebindingExtensions.cs
implementations:
  - id: unity-technologies-inputsystem
    variant: Unity Input System rebinding
    repo: Unity-Technologies/InputSystem
    commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
    tech: C#
    licence: NOASSERTION
    summary: Unity's Input System runs an interactive rebinding operation that watches input events, records each control's starting actuation so only fresh presses count, scores candidate controls, optionally waits for the press to settle, and applies the result as an override path on the binding.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 2820
          - 2858
        sha256: 5641a2c85eb0924487e1c13296eb8ff6c29a9b7c04fc40f33578e3c8f5a099cb
        licence: NOASSERTION
        note: PerformInteractiveRebinding in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 1545
          - 1565
        sha256: 8a86b83c24bea73c6da75088221edb5ad9315db051565531585d5bcbba5bc375
        licence: NOASSERTION
        note: WithAction in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 1769
          - 1790
        sha256: cb36c84656da81dd340ba75ef80ab84af23f92763f4e407fa9d8044c3576ea8c
        licence: NOASSERTION
        note: WithoutGeneralizingPathOfSelectedControl in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 2735
          - 2766
        sha256: cb6d8b209efbd4e39bd4886ed6a0835e491f5cf7a2acab974ca109f89a36288b
        licence: NOASSERTION
        note: m_StartingActuations in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 542
          - 550
        sha256: bf2244d54300df36f8d14c83f8ce4bb02d070fae30f5344037f699b95f2c9248
        licence: NOASSERTION
        note: newPath in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 577
          - 602
        sha256: 7dc02f5b6b985d2914783da6f46b5d02bfefbc3ec2a2157c9034bea038592911
        licence: NOASSERTION
        note: effectivePath in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 1938
          - 1957
        sha256: e2a27ab18a89db651c40f97381b1664ebe794338d973c0cb845e98606de7d2d0
        licence: NOASSERTION
        note: WithTimeout in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Packages/com.unity.inputsystem/InputSystem/Runtime/Actions/InputActionRebindingExtensions.cs
        lines:
          - 1295
          - 1298
        sha256: d07d047aa8ccc450e1b23f3b70adbe5cc60b2246427a82c2c5702b7f894f23e2
        licence: NOASSERTION
        note: LogWarning in InputActionRebindingExtensions.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindActionUI.cs
        lines:
          - 176
          - 220
        sha256: 121b907f13d63633eebc89d61875c8bb5460e4d0637bf56c18fd653d677f06aa
        licence: NOASSERTION
        note: ResolveActionAndBinding in RebindActionUI.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindActionUI.cs
        lines:
          - 243
          - 287
        sha256: 0be1b4a155359f854abb59e079ed0bd9e03551d18009b1f31bf86c20a0892497
        licence: NOASSERTION
        note: SwapBinding in RebindActionUI.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindActionUI.cs
        lines:
          - 289
          - 333
        sha256: d538be6f36b19329fa606f6f862398b9d5843187c47a6950250da0f4279f4cc4
        licence: NOASSERTION
        note: CleanUp in RebindActionUI.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindActionUI.cs
        lines:
          - 334
          - 393
        sha256: fdcf7b96e44aab6487e5e9c09a8fc4b53169510b15c6a387a7b599b2c7691917
        licence: NOASSERTION
        note: WithActionEventNotificationsBeingSuppressed in RebindActionUI.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindActionUI.cs
        lines:
          - 394
          - 398
        sha256: 4cc0e353c8baa0a7959be3a6e79eceaa98f0fe2e9a9f9814c2835275f595053e
        licence: NOASSERTION
        note: m_RebindStartEvent in RebindActionUI.cs
      - kind: code
        repo: Unity-Technologies/InputSystem
        commit: 2fdaceac36f14640cfd84705f6a1066ea8fcc1a8
        path: Assets/Samples/RebindingUI/RebindSaveLoad.cs
        lines:
          - 18
          - 61
        sha256: 5bf63e4be2c93758c973be378542f996b4ba8b340963199d5ea47c070e7a0fc2
        licence: NOASSERTION
        note: SaveBindingOverridesAsJson in RebindSaveLoad.cs
related:
  - gameplay.platformer-game-feel
  - ui.immediate-mode-ui
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The original default bindings, kept so the player can reset an override."
  - "Gameplay code that reads actions. Rebinding changes which control drives an action, not the action names."
---

## Inputs and assumptions

An action map whose actions have bindings with control paths (for example a keyboard key or a gamepad button). The binding the player wants to change. A settings store for overrides.

## Reference mechanism

Unity's rebinding operation is started for one binding of an action, with the action disabled so the press does not also trigger gameplay. It then listens to raw input events from every device. Each control seen in an event becomes a candidate if it is actuated past a threshold; because a stick may already be pushed or a trigger half held when rebinding starts, the operation remembers each control's starting actuation and only accepts movement past the threshold relative to that. Noisy controls (sensors, the mouse position) and anything excluded by the game (such as the Escape key, often used to cancel) are skipped, and the operation can be limited to a control type or a device layout. Candidates are scored, by default by how strongly they are actuated, and the best one wins; an optional delay lets the player settle before committing so a slightly sloppy press on a stick does not pick the wrong direction. On completion the chosen control's path (optionally generalised from a specific device to the device layout, so it works on any gamepad) is applied as an override on the binding rather than replacing the original, so reset-to-default is simple. The sample UI also checks whether another binding already uses the new path and swaps the two when it does, and saves all overrides as JSON.

## Data contract

Binding: original path, override path (nullable), groups (control schemes). Rebinding operation: target action and binding index, expected control type, excluded paths, cancel path, timeout, starting actuations map, candidate list with scores, completion and cancel callbacks. Saved settings: list of action id, binding id, override path.

## Implementation sequence

1. Disable the action, start the rebinding for the chosen binding and show a prompt.
2. Snapshot each control's current actuation as its starting value.
3. For every input event, consider controls that moved past the threshold relative to their start, skipping noisy and excluded controls.
4. Score candidates by actuation and keep the best; wait a short settle time if configured.
5. On completion, generalise the path if wanted, check for a conflicting binding and swap or warn, then apply it as an override.
6. Re-enable the action, save overrides, and offer a reset that clears them.

## Pitfalls and failure modes

Rebinding while the action is enabled fires the action with the very press used to rebind. Without a starting-actuation snapshot, a resting stick or a held key is taken as the new binding immediately. Binding to a specific device instance breaks when a different controller is plugged in. Composite bindings (WASD as one 2D vector) must be rebound part by part.

## Performance notes

Negligible; it runs only while the player is in the rebinding screen. No numbers were measured for this card.

## Test vectors

A trigger resting at 0.3 with a threshold of 0.2 must reach above 0.5 to count. Pressing Escape during rebinding with Escape as the cancel path cancels and leaves the binding unchanged. Rebinding Jump to the key already used by Crouch swaps them: Crouch gets Jump's old key.

## Alternatives

A fixed list of selectable presets is simpler but less accessible. Remapping at the OS or platform level (Steam Input) covers all games but cannot know game actions. Text fields for key names are error-prone and should be avoided.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Unity-Technologies/InputSystem (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
