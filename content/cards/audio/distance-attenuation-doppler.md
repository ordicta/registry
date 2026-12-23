---
id: audio.distance-attenuation-doppler
title: Distance attenuation, sound cones and Doppler pitch
summary: Make a 3D sound quieter with distance using clamped inverse, linear or exponential falloff, quieter when it faces away using cones, and higher or lower in pitch as source and listener move, following the OpenAL model.
domain: audio
tags:
  - spatial-audio
  - attenuation
  - doppler
  - sound-cones
  - openal
status: draft
diagram:
  file: distance-attenuation-doppler.svg
  alt: "Left top, gain against distance from the minimum to the maximum distance for the inverse (default), linear and exponential models, all flat at 1 inside the minimum. Top right, a source cone: gain 1 inside the inner cone, the outer gain beyond the outer cone, a blend between. Bottom, a car approaching a listener with its pitch above 1, below 1 once it has passed, and the formula (c - f vls) / (c - f vss). Right, miniaudio's spatializer steps per audio buffer."
demo:
  id: doppler
  animated: true
references:
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52258
      - 52269
    sha256: f0069b359bd01936ed06a3a50ca5b869a6f7ae7c31122d826cc1f3dfaa28b4e2
    licence: Public domain or MIT-0
    note: Defaults - inverse distance model, minimum gain 0, minimum distance 1, no maximum distance, rolloff 1 and Doppler factor 1.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 51863
      - 51888
    sha256: a4ae6adcf8960f18fe3013ce3168d3fbd467c43aa07b2ebecbe08ac86b3ef320
    licence: Public domain or MIT-0
    note: The three distance models - inverse, linear and exponential - each clamping distance between the minimum and maximum distance and scaled by rolloff, and returning full volume if the minimum is not below the maximum.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52490
      - 52532
    sha256: 7022b0f9d9764176369dc45878bbeee0f9f5bf169ae2fb8029c4712dd6c0b979
    licence: Public domain or MIT-0
    note: Cone gain - full volume inside the inner cone, the outer gain outside the outer cone, and a linear blend between, from the dot product of the facing and the direction to the listener.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52546
      - 52565
    sha256: 7a037290b71e3860b9e5a918f27d787f77f84107a2f9f7cf9abb2dd5a682c1a4
    licence: Public domain or MIT-0
    note: With the attenuation model set to none, the sound is only channel-converted and the Doppler pitch is left at 1.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52586
      - 52638
    sha256: 17f69412d01e58428cf042a7e6e21f06984f604418c71860633524571209586b
    licence: Public domain or MIT-0
    note: Per buffer - get the listener velocity and speed of sound, find the sound's position relative to the listener, take its distance and run the chosen distance model.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52688
      - 52698
    sha256: a938c4339563b16d66a1f84f9fe054056b2e5751cbeffe82fab1ee6e9ac13073
    licence: Public domain or MIT-0
    note: The combined gain is clamped between the minimum and maximum gain and set on every output channel.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 52820
      - 52834
    sha256: 5bcf51eb04a2b35986318db8f5e1d731855729c3daf6b729116de3f621070aac
    licence: Public domain or MIT-0
    note: The gainer smooths the change in gain over the buffer; then the Doppler pitch is recomputed from listener and source positions and velocities, or left at 1 when the Doppler factor is 0.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 51891
      - 51924
    sha256: 11d60f176cca4e3581c250826ba54ab59b6266091a65498bad9c6a26e69c6901
    licence: Public domain or MIT-0
    note: Doppler ratio from the OpenAL formula - listener and source speeds along the line between them, each capped below the speed of sound divided by the Doppler factor, and 1 when the two positions coincide.
  - kind: code
    repo: mackron/miniaudio
    commit: 877ea4a7c2601c7b0f2a44e83dfac42e6470fea6
    path: miniaudio.h
    lines:
      - 76870
      - 76885
    sha256: abd6ca97abe91d3ddc7da5087e53964733bf423945bf4bcde02c21154dd593a3
    licence: Public domain or MIT-0
    note: The Doppler pitch is applied by changing the resampler's rate ratio, multiplied with the sound's own pitch and the sample-rate ratio; resampling is not skipped at a ratio of 1.
  - kind: doc
    title: miniaudio programming manual, Engine and spatialization
    url: https://miniaud.io/docs/manual/index.html
  - kind: doc
    title: OpenAL 1.1 Specification and Reference (distance models and Doppler shift)
    url: https://www.openal.org/documentation/openal-1.1-specification.pdf
related:
  - audio.binaural-hrtf
  - audio.node-graph-mixing
  - audio.reverb-time-estimation
  - audio.lookahead-scheduling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The game's positions, facings and velocities. They are read once per audio buffer and never written."
  - "Each sound's own pitch setting. The Doppler ratio is multiplied with it when the resampling rate is set."
---

## Inputs and assumptions

A listener with a position, facing direction and velocity (usually the camera or the player's head), and sound sources, each with a position, facing direction, velocity and settings: which distance model to use, a minimum distance (inside it the sound is at full volume), a maximum distance (beyond it the sound stops getting quieter), a rolloff factor (how fast it fades), cone angles and an outer gain, and a Doppler factor. Sound is processed in buffers of a few hundred samples, so these values are read once per buffer, not per sample. Velocities use world units each second, and the speed of sound defaults to 343.3, as in OpenAL, so world units are assumed to be metres.

## Reference mechanism

Per buffer, miniaudio's spatializer works out where the source is relative to the listener, takes the distance, and turns it into a volume (gain) with one of three curves, all of which clamp the distance between the minimum and maximum first. The inverse model divides the minimum distance by itself plus rolloff times how far past the minimum the source is, so the volume halves when that extra distance equals the minimum distance divided by the rolloff; this is the closest to how sound actually fades and is the default. The linear model falls in a straight line from full volume at the minimum distance to 1 - rolloff at the maximum, which is easy for designers to reason about and lets a sound fade fully to silence. The exponential model raises distance over minimum distance to the power of minus rolloff. These match OpenAL's clamped distance models. If the minimum is not below the maximum, all three return full volume rather than divide by zero.

Cones make a source directional, like a loudspeaker or a character talking. The cosine of the angle between the source's facing and the direction to the listener is compared with the cosines of half the inner and half the outer cone angle: inside the inner cone the gain is 1, outside the outer cone it is the outer gain, and in between it blends linearly. The listener can have a cone too, which quietens sounds behind it. With a 360-degree inner cone, the default, the cone does nothing. The gain is then clamped between a minimum and maximum, applied per output channel, and smoothed over the buffer by a gainer so a sudden jump in volume does not click.

Doppler is the change in pitch heard when a source rushes past. After the buffer, miniaudio takes the line from source to listener and measures how fast the listener and the source are each moving along it. Each speed is capped just below the speed of sound divided by the Doppler factor, to avoid dividing by zero or flipping the sign. The pitch ratio is (speed of sound - factor x listener speed) over (speed of sound - factor x source speed): a source moving towards the listener makes the bottom smaller and the pitch higher, and one moving away makes it lower. The Doppler factor exaggerates (above 1) or disables (0) the effect. The engine applies the ratio by changing the resampler's rate, multiplied by the sound's own pitch, so the sound plays slightly faster or slower; it is not a separate pitch-shift effect.

## Data contract

Per source: position, direction, velocity; model in {none, inverse, linear, exponential}; minDistance (default 1), maxDistance (default unlimited), rolloff (default 1), minGain, maxGain, cone (inner, outer angles in radians, outer gain), dopplerFactor (default 1). Listener: position, direction, velocity, speedOfSound (343.3), optional cone. Per buffer: rel = source relative to listener; d = |rel|; dc = clamp(d, min, max); inverse: min / (min + rolloff (dc - min)); linear: 1 - rolloff (dc - min) / (max - min); exponential: (dc / min)^-rolloff; gain x= cone(source facing, -rel/d) x listener cone; gain = clamp(gain, minGain, maxGain). Doppler: SL = listener - source; vls = (SL . vListener)/|SL|, vss = (SL . vSource)/|SL|, each min(v, c / factor); pitch = (c - factor vls) / (c - factor vss), or 1 when |SL| = 0 or factor = 0.

## Implementation sequence

1. Store per-source spatial settings and a listener with position, facing and velocity.
2. Each audio buffer, compute the source's position and facing relative to the listener.
3. Evaluate the chosen distance model with the clamped distance.
4. Multiply by the source cone and the listener cone, clamp, and hand the per-channel gains to a smoother.
5. Pan across the output channels using the relative direction (or pass it to an HRTF stage).
6. Compute the Doppler ratio from velocities and feed it, times the sound's pitch, into the resampler.
7. Derive velocities from positions each game frame if the game does not track them, and smooth them.

## Pitfalls and failure modes

Velocity taken from a teleport or a respawn produces a huge one-frame Doppler squeal; reset or clamp it. Per-frame velocities computed from noisy positions make the pitch wobble; smooth them. Inverse falloff never reaches zero, so with the default unlimited maximum distance, distant sounds are still mixed; set a maximum distance or cull by gain. With min greater than or equal to max, attenuation silently switches off. Linear rolloff above 1 drives the gain below zero before the clamp to minGain; keep minGain at 0 or above. Changing gain without smoothing clicks. Units matter: if a world unit is not a metre, scale the speed of sound or the Doppler factor. miniaudio skips Doppler when the attenuation model is none. Cone angles are full angles, not half angles.

## Performance notes

All of this runs once per sound per buffer, a handful of vector operations, so the cost is negligible next to resampling and mixing. Doppler forces resampling on; miniaudio notes that resampling should not be skipped at a ratio of exactly 1, to avoid a glitch when the ratio moves away from 1. No timings were taken for this card.

## Test vectors

Worked by hand from the cited code on 15 Dec 2026. Inverse model, min 1, rolloff 1: distance 4 gives 0.25, distance 0.5 is clamped to 1 and gives 1. Linear, min 1, max 11, rolloff 1: distance 6 gives 0.5. Exponential, min 1: rolloff 1 at distance 4 gives 0.25, rolloff 2 gives 0.0625. Cone with inner 90 degrees, outer 180 degrees, outer gain 0.25, listener 60 degrees off the source's facing: 0.25 + 0.75 x (0.5 / 0.7071), about 0.780. Doppler with speed of sound 343.3 and factor 1, listener still: source approaching at 20 gives 343.3 / 323.3, about 1.062; receding at 20 gives about 0.945. Source still and listener moving towards it at 20 gives 363.3 / 343.3, about 1.058.

## Alternatives

Hand-authored falloff curves per sound (common in middleware such as FMOD and Wwise) instead of fixed models. Distance-based low-pass filtering for air absorption on top of gain. HRTF binaural rendering for direction instead of plain panning. Simulated propagation (occlusion, portals, reverb sends) for indoor scenes. Pitch-shifting without changing playback speed when the sound's length must stay fixed.
