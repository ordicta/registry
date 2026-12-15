---
id: animation.weighted-clip-crossfade
title: Weighted crossfade between animation clips
summary: Switch a character between animations by ramping one clip's weight down and the other's up over a short time and averaging poses by weight, with optional time warping so clips of different lengths stay in step.
domain: animation
tags:
  - crossfade
  - animation-blending
  - transitions
  - weights
  - mixer
status: draft
diagram:
  file: weighted-clip-crossfade.svg
  alt: "Top left, two weight lines over time: walk falls from 1 to 0 while run rises from 0 to 1 over the fade duration, crossing at one half. Below, a property mixer box shows how each clip's sampled value is folded in with weight divided by the running total, and how any missing weight is filled from the rest pose. A dashed line shows the optional time warp, where each clip's playback speed is scaled by the ratio of clip lengths at the start or end of the fade. Right, the steps three.js follows."
demo:
  id: crossfade
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 0142f77b52396149fec1208dabb15ea854b70351
    path: src/animation/AnimationAction.js
    lines:
      - 337
      - 361
    sha256: 4eaf5f58cca3d5a65f66e1d889a0f9bc761bd34482760bcc24f507bbfe8da6fc
    licence: MIT
    note: crossFadeFrom - fade the old action out and this one in over the same duration; with warp on, also ramp the old clip's speed from 1 to the length ratio and the new clip's speed from the inverse ratio to 1, restoring the original speeds afterwards.
  - kind: code
    repo: mrdoob/three.js
    commit: 0142f77b52396149fec1208dabb15ea854b70351
    path: src/animation/AnimationAction.js
    lines:
      - 938
      - 960
    sha256: fa06cfe4b16fb761a6c3772634dca990903535e02d71e11e0bf2bd5ff62e1e34
    licence: MIT
    note: A fade is a two-key interpolant borrowed from the mixer - (now, start weight) and (now + duration, end weight).
  - kind: code
    repo: mrdoob/three.js
    commit: 0142f77b52396149fec1208dabb15ea854b70351
    path: src/animation/AnimationAction.js
    lines:
      - 641
      - 676
    sha256: cf8516a15d1a02a183394381cd2018ea141eefc45275613995673c7ab241615d
    licence: MIT
    note: Each frame the action's weight is multiplied by the fade interpolant; once the fade's end time has passed, the fade is dropped, and an action that faded to zero is disabled.
  - kind: code
    repo: mrdoob/three.js
    commit: 0142f77b52396149fec1208dabb15ea854b70351
    path: src/animation/PropertyMixer.js
    lines:
      - 130
      - 165
    sha256: 48eaf8f12ad7d802f4fe93ecaa54be2b2d7051b7ddc5bac47a6d9824aa88b9ca
    licence: MIT
    note: Accumulation per animated property - the first contribution is copied, each later one is mixed in with weight divided by the new running total, which gives a weighted average in any order.
  - kind: code
    repo: mrdoob/three.js
    commit: 0142f77b52396149fec1208dabb15ea854b70351
    path: src/animation/PropertyMixer.js
    lines:
      - 198
      - 221
    sha256: 08fc41f9f8d3898668d9b3f0e95963f3cecdda42f552152a29ed5cb80024d790
    licence: MIT
    note: Applying - if the weights add up to less than one, the property's original value fills the remainder before the result is written to the object.
  - kind: doc
    title: three.js documentation (AnimationAction and AnimationMixer)
    url: https://threejs.org/docs/
  - kind: doc
    title: three.js examples (animation / skinning / blending)
    url: https://threejs.org/examples/
related:
  - animation.inertialization
  - animation.blend-space-2d
  - animation.additive-blending
  - animation.quaternion-slerp
  - animation.linear-blend-skinning
  - animation.motion-matching
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

When a character goes from walking to running, cutting straight from one clip to the other makes the body snap. The classic fix is a crossfade: for a fraction of a second both clips play, the old clip's influence (its weight) slides from 1 to 0 and the new one's from 0 to 1, and the final pose is a weighted blend. It is the transition most engines offer by default and the baseline that newer methods such as inertialization are compared with. Inputs: two clips that animate the same bones, a fade duration, and the current time. Assumptions: the poses are reasonably similar, and joint rotations are blended as quaternions.

## Reference mechanism

In three.js, an AnimationAction plays one clip on one object and an AnimationMixer runs all actions. crossFadeFrom tells the old action to fade out and the new one to fade in over the same duration. A fade is stored as a tiny interpolant with two keys, (now, start weight) and (now + duration, end weight), borrowed from a pool the mixer keeps so no allocation happens per transition. Each frame, an action's effective weight is its base weight times the interpolant's value at the current time. After the end time passes, the fade is removed; an action whose fade ended at zero is disabled so it stops costing anything.

When the warp option is on, crossFadeFrom also ramps playback speeds. The old clip's speed goes from 1 to (old length / new length) and the new clip's speed goes from (new length / old length) to 1, so at both ends of the fade the two clips run at matching cycle rates and feet do not slide against each other. The original speeds are restored when the warp finishes.

Blending happens per animated property in a PropertyMixer. Each enabled action samples its clip and hands the value in with its weight. The first value is copied; every later value is mixed into the running result with a factor of weight divided by the new total weight. Doing this step by step yields the weighted average without knowing all the weights up front. Quaternions use spherical interpolation in that mix. When the result is applied, if the total weight is under one, the property's original (rest) value makes up the rest, so a lone action at weight 0.3 leans the object 30 percent of the way from its rest pose. The value is written to the object only if it changed.

## Data contract

Per action: clip, base weight, time scale, enabled flag, and optional fade and warp interpolants (two keys each). Per property: an accumulation buffer, the original value and a cumulative weight. Each frame: sample each enabled action, accumulate with its effective weight, apply. Guarantees: the blended value is the weight-normalised average of the contributions; with total weight below one the rest value fills the gap; during a crossfade with equal durations the two fade weights always add to one.

## Implementation sequence

1. Start the new clip if it is not playing, usually from time zero or at a matching phase.
2. Schedule two fades: old from its current weight to 0, new from 0 to 1, both from now to now + duration.
3. Optionally schedule speed warps using the ratio of clip lengths.
4. Each frame, effective weight = base weight x fade value; drop finished fades and disable actions that reached zero.
5. For every bone property, accumulate samples from all enabled actions with weight / running total; use spherical interpolation for rotations.
6. If the total is under one, blend in the rest pose; write the result.

## Pitfalls and failure modes

Fading between poses that differ a lot (a crouch to a jump) produces a mushy in-between pose that never existed, and feet slide because neither clip's contacts are respected. Starting the new clip at time zero instead of a matching phase makes walk-to-run fades stumble; warping only fixes cycle speed, not phase. Starting a second crossfade before the first ends needs care, because both the outgoing and incoming actions already have fades; three.js simply replaces the keys from the current time, which can jump an action's weight back to 1. Linear weight ramps start and stop abruptly; an eased curve can look softer. Fading to an action whose base weight is not 1 scales the final weights too. The cost is two clips sampled for the whole fade.

## Performance notes

During the fade, every animated property is sampled twice and mixed once more; outside fades, disabled actions cost nothing. Fade interpolants come from a pool, so transitions do not allocate. The final write is skipped when the value did not change. No timings were taken for this card.

## Test vectors

Worked from the mixer rule. Two contributions to one scalar property, A = 10 with weight 0.25 and B = 20 with weight 0.75: first copy 10 (total 0.25), then mix 20 in with factor 0.75 / 1.0, giving 17.5; total is 1, so the rest value is not used. A single contribution of 10 at weight 0.5 with a rest value of 0: the remainder 0.5 is filled from rest, giving 5. A 0.4 second crossfade started at time 2.0 gives the new action weight 0.5 at time 2.2 and the old one 0.5.

## Alternatives

Inertialization switches to the new clip at once and decays the pose difference over time, so only one clip is sampled and the new motion's contacts are respected. Blend spaces mix several clips continuously by a parameter such as speed, which avoids transitions between related clips. Motion matching picks the next frame from a database so transitions are part of the data. Additive layers add a difference on top of a base clip rather than replacing it.
