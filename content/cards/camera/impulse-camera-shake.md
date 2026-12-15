---
id: camera.impulse-camera-shake
title: Impulse-driven camera shake
summary: "Raise shake as events in the world: each impulse has an envelope, a position, a radius and a propagation speed, and every camera samples the sum of impulses that have reached it, scaled by distance."
domain: camera
tags:
  - camera-shake
  - impulse
  - screen-shake
  - attenuation
  - feedback
  - discovered-via-blueprintbin
status: draft
diagram:
  file: impulse-camera-shake.svg
  alt: 'Outline of Impulse-driven camera shake. Left: the 6 steps of the implementation sequence in order, from "Define an impulse source with a signal shape and an envelope" to "Drop events whose envelope has ended for the farthest possible listener". Right: the implementation it describes: Cinemachine impulse system (Unity-Technologies/com.unity.cinemachine). Bottom: the main cost note.'
references:
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
    lines:
      - 26
      - 70
    sha256: 74eb32793d679a517b0442ecae4fb1a8c7dc9c5150c42d078c3a1f5126c66afc
    licence: NOASSERTION
    note: ImpulseChannel in CinemachineImpulseDefinition.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
    lines:
      - 95
      - 110
    sha256: 61fcdbc45c458955d4a6b9a596b035b58c67c8711075123a8fa7a8eb43eec473
    licence: NOASSERTION
    note: ImpulseType in CinemachineImpulseDefinition.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
    lines:
      - 190
      - 221
    sha256: 71b8a8742755d19701566c9a25bc523020944c618a6a83fc0521d0486074276e
    licence: NOASSERTION
    note: PropagationSpeed in CinemachineImpulseDefinition.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
    lines:
      - 323
      - 354
    sha256: 66a44b0f162a225891ccb89ea6698157931da56a9e6df2e463a11fa2ba22ca84
    licence: NOASSERTION
    note: CreateAndReturnEvent in CinemachineImpulseDefinition.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
    lines:
      - 383
      - 402
    sha256: 4a0f2ffc885bb6b5c9803f63b6186ed397d1f7cec9773172c84b70dc61c97355
    licence: NOASSERTION
    note: GetSignal in CinemachineImpulseDefinition.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
    lines:
      - 96
      - 128
    sha256: a765a537aeaa71d8ee09462a27d9792cdd2a35f6ce96896d4e848fee0e4fb1a5
    licence: NOASSERTION
    note: GetValueAt in CinemachineImpulseManager.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
    lines:
      - 168
      - 176
    sha256: ba13e6b2b559b182641c5d71984acadedb4f46bdeebc54df29b0ee2d1b11deb3
    licence: NOASSERTION
    note: EvaluateDissipationScale in CinemachineImpulseManager.cs
  - kind: code
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
    lines:
      - 234
      - 286
    sha256: a2bda47725645a06e3277e7412245d79cf93c9f7e50efc93ddf93320f19e144b
    licence: NOASSERTION
    note: DistanceDecay in CinemachineImpulseManager.cs
implementations:
  - id: unity-technologies-com-unity-cinemachine
    variant: Cinemachine impulse system
    repo: Unity-Technologies/com.unity.cinemachine
    commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
    tech: C#
    licence: NOASSERTION
    summary: Unity's Cinemachine queues impulse events with a signal, an envelope and spatial decay; listeners on cameras sum the decayed signals at their position, delay them by distance over propagation speed, and can add a secondary reaction noise.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
        lines:
          - 26
          - 70
        sha256: 74eb32793d679a517b0442ecae4fb1a8c7dc9c5150c42d078c3a1f5126c66afc
        licence: NOASSERTION
        note: ImpulseChannel in CinemachineImpulseDefinition.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
        lines:
          - 95
          - 110
        sha256: 61fcdbc45c458955d4a6b9a596b035b58c67c8711075123a8fa7a8eb43eec473
        licence: NOASSERTION
        note: ImpulseType in CinemachineImpulseDefinition.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
        lines:
          - 190
          - 221
        sha256: 71b8a8742755d19701566c9a25bc523020944c618a6a83fc0521d0486074276e
        licence: NOASSERTION
        note: PropagationSpeed in CinemachineImpulseDefinition.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
        lines:
          - 323
          - 354
        sha256: 66a44b0f162a225891ccb89ea6698157931da56a9e6df2e463a11fa2ba22ca84
        licence: NOASSERTION
        note: CreateAndReturnEvent in CinemachineImpulseDefinition.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseDefinition.cs
        lines:
          - 383
          - 402
        sha256: 4a0f2ffc885bb6b5c9803f63b6186ed397d1f7cec9773172c84b70dc61c97355
        licence: NOASSERTION
        note: GetSignal in CinemachineImpulseDefinition.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 96
          - 128
        sha256: a765a537aeaa71d8ee09462a27d9792cdd2a35f6ce96896d4e848fee0e4fb1a5
        licence: NOASSERTION
        note: GetValueAt in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 168
          - 176
        sha256: ba13e6b2b559b182641c5d71984acadedb4f46bdeebc54df29b0ee2d1b11deb3
        licence: NOASSERTION
        note: EvaluateDissipationScale in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 234
          - 286
        sha256: a2bda47725645a06e3277e7412245d79cf93c9f7e50efc93ddf93320f19e144b
        licence: NOASSERTION
        note: DistanceDecay in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 294
          - 340
        sha256: f2878c74fc0282b6c223f45701d9663d6aa3224472fcc36dbca943a6ef21e303
        licence: NOASSERTION
        note: GetDecayedSignal in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 357
          - 393
        sha256: 7a6e0e384385df10b2e900f2ec8037d28d3f43e87baad61a6464e3f8771ffdf1
        licence: NOASSERTION
        note: GetImpulseAt in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 403
          - 449
        sha256: 456ffc6283ff77ddc56609fcc91aac2b8321794f56a24dcfac95b0dd71c66003
        licence: NOASSERTION
        note: GetStrongestImpulseAt in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseManager.cs
        lines:
          - 451
          - 485
        sha256: bac8fba32d82f49e6b3a721be6f467c74dd32f10b198c2ed114d7c54f354dd02
        licence: NOASSERTION
        note: CurrentTime in CinemachineImpulseManager.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseListener.cs
        lines:
          - 18
          - 25
        sha256: 3fc824a750fecc9e40e5e96ba4d4ebbd59b6556a82005aadb2209272e735a3b8
        licence: NOASSERTION
        note: ApplyAfter in CinemachineImpulseListener.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseListener.cs
        lines:
          - 150
          - 192
        sha256: 62d4da3af558d223cd2cb815e7f595dd0e209094e1c33a05c2c97c5c6a40fb75
        licence: NOASSERTION
        note: GetReaction in CinemachineImpulseListener.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseListener.cs
        lines:
          - 210
          - 224
        sha256: 0133e88633d1cb6c4bb0448d812ee9c22b40fab1606c6c1eff3e5891b03f32b4
        licence: NOASSERTION
        note: Reset in CinemachineImpulseListener.cs
      - kind: code
        repo: Unity-Technologies/com.unity.cinemachine
        commit: d4eb4f2b90295cdd615a49d5cbbc89f9f0fa46d5
        path: com.unity.cinemachine/Runtime/Impulse/CinemachineImpulseListener.cs
        lines:
          - 231
          - 277
        sha256: d62c9c7a1767b62f77e1df90422a432bdf247fa2955242eb379f159753192401
        licence: NOASSERTION
        note: PostPipelineStageCallback in CinemachineImpulseListener.cs
related:
  - camera.third-person-camera
  - animation.critically-damped-spring
  - procedural.noise-simplex
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The camera's follow and framing logic. Shake adds an offset on top and is removed when it ends."
  - "Gameplay aiming and hit detection, which use the unshaken camera when they need precise rays."
---

## Inputs and assumptions

Events that should shake the camera (explosions, landings, hits), each with a world position, a strength and a raw signal (a noise profile or a recorded curve). Per camera, a listener position and gains.

## Reference mechanism

Cinemachine's impulse manager keeps a list of active events. Each event has a signal source, an envelope (attack, sustain, decay), a start time, a position, a radius, a dissipation distance and a propagation speed. To evaluate an event for a listener, the manager computes the distance, subtracts distance divided by propagation speed from the elapsed time so far-away cameras feel the shake later, reads the envelope at that delayed time, and multiplies by a distance decay. The decay is 1 inside the radius, 0 beyond radius plus dissipation distance, and in between follows linear, cosine (soft) or exponential falloff, or a custom spread curve. The signal's position offset is scaled by that factor and its rotation is interpolated from identity by it; in rotate-toward-source mode the offset is also turned to point along the direction from the event. An event expires when its envelope has finished even for the farthest listener it can reach. On the camera, the listener sums all events, and an optional reaction adds secondary noise whose amount jumps to the strength of the incoming impulse and then damps away over a duration that grows with that strength.

## Data contract

Event: start time, envelope (duration, curves, hold flag), signal source with GetSignal(t) giving a position offset and rotation, position, radius, dissipation distance, dissipation mode or custom spread, propagation speed, channel mask. Listener: position, channel mask, gain, use2D flag. Output per frame: a position offset and rotation applied after the camera's normal pipeline.

## Implementation sequence

1. Define an impulse source with a signal shape and an envelope.
2. At gameplay events, raise an impulse with position and strength; store it with the current time.
3. Each frame, for every listener and event on a shared channel, compute distance, delayed time, envelope value and distance decay.
4. Scale the signal sample by envelope times decay and add it to the listener's total.
5. Apply the total after the camera has been positioned, then optionally add a damped reaction noise.
6. Drop events whose envelope has ended for the farthest possible listener.

## Pitfalls and failure modes

Applying shake before the camera's follow logic feeds it back into the follow and causes drift; add it as the last stage. Summing many simultaneous impulses can exceed comfortable amplitudes; clamp or use the strongest only (Cinemachine offers both). Shaking position on a camera close to walls can push it through geometry. Large rotational shake causes motion sickness; give players a setting to scale it down.

## Performance notes

Cost is events times listeners per frame, with a few curve and noise evaluations each; dozens of events are negligible. No numbers were measured for this card.

## Test vectors

Linear decay, radius 5, dissipation 10: a listener at distance 3 gets factor 1, at 10 gets 0.5, at 15 or more gets 0. Soft decay at the halfway point (distance 10) gives 0.5 * (1 + cos(pi/2)) = 0.5. Propagation speed 20 m/s: a listener 40 m away starts shaking 2 s after the event.

## Alternatives

Trauma-based shake (a single 0 to 1 trauma value that decays, with shake amplitude proportional to trauma squared and driven by Perlin noise) is simpler and works well for one camera. Spring-based shake kicks a damped spring with each hit. Animation-curve shake is fine for scripted moments but does not respond to where events happen.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Unity-Technologies/com.unity.cinemachine (NOASSERTION), read at the pinned commits above. This card is the registry's own description of that code.
