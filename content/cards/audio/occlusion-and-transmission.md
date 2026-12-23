---
id: audio.occlusion-and-transmission
title: "Sound occlusion: muffling what is behind a wall"
summary: Work out how much of a sound the listener has a clear line to, work out what the walls in between let through in low, middle and high frequencies, and turn the two into a volume and a filter that change smoothly.
domain: audio
tags:
  - occlusion
  - transmission
  - raycast
  - low-pass
  - spatial-audio
status: draft
diagram:
  file: occlusion-and-transmission.svg
  alt: "Left, a listener sends lines to eight points in a ball around a sound. A wall stops five and three arrive, so the occlusion value is 0.375. Below it, the formula level = v + (1 - v) x T. Right, the five steps for each sound: test the points, take the share seen, follow the centre line through the walls, mix the two in each band, and set the volume from the loudest band."
references:
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/direct_simulator.cpp"
    lines: [142, 183]
    sha256: e8bb40e89d1981b3be820ab264453c5ed78a9b53002834abbe26ddf99675221b
    licence: Apache-2.0
    note: "Volumetric occlusion (C++) - tests points in a ball around the source, drops those cut off from the source itself, and returns the share of the rest that the listener can see."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/direct_simulator.cpp"
    lines: [185, 272]
    sha256: c6ab2540662a06ae150eb437f86a614e508bcdde6b752b66fc5c8240ba070c1d
    licence: Apache-2.0
    note: "Transmission (C++) - follows the centre line from both ends in turn, multiplies the coefficients of the surfaces it meets, and takes a square root after two or more hits."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/direct_effect.cpp"
    lines: [87, 151]
    sha256: 1cd8535c3bef174b624c97e64819ad3bde5f4ed591350e2d9e9e95d3d6a0ef74
    licence: Apache-2.0
    note: "calculateGainAndEQ (C++) - mixes the occlusion value with the transmission of each band, or with their average, then hands over to the gain normaliser."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/eq_effect.cpp"
    lines: [50, 114]
    sha256: fee3dadbc26716534bfecc62424a10789eef516e520884d1318e8eac1c0e8b66
    licence: Apache-2.0
    note: "EQEffect::apply (C++) - when the band gains change, runs the old and the new filters over one buffer and fades between them."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/eq_effect.cpp"
    lines: [154, 183]
    sha256: 8e5e59b85da8da69d463f4cdf1876fe450ba548472ad9c91a7139bff6a20c825
    licence: Apache-2.0
    note: "normalizeGains (C++) - moves the loudest band into the overall volume and keeps the other bands at or above 0.0625 of it."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/sampling.cpp"
    lines: [102, 121]
    sha256: 67e9b344c478f5dc8f7f39a30c591872eaa0a01ff9fd996a455f9f6bcf4dc486
    licence: Apache-2.0
    note: "The point set (C++) - an even spread through a unit ball from three radical-inverse sequences, with a cube root on the radius."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/gain_effect.cpp"
    lines: [40, 73]
    sha256: 6d534b6b5c69d6516fc5e53da4e98863db86e24935cfad802dc3d19c1000ef27
    licence: Apache-2.0
    note: "GainEffect::apply (C++) - moves the volume part of the way to its target in each buffer, in a straight line within the buffer."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "core/src/core/bands.cpp"
    lines: [31, 32]
    sha256: 905e6a1772a950857e6e18a9ff40bfe9c1094bbb9c0931855a4b327ebbf1b192
    licence: Apache-2.0
    note: "The three-band split - below 800 Hz, 800 Hz to 8 kHz, and above."
  - kind: code
    repo: ValveSoftware/steam-audio
    commit: b93101c9dc1c80c7489b15755aea3e2b69873077
    path: "unity/src/project/SteamAudioUnity/Assets/Plugins/SteamAudio/Scripts/Runtime/SteamAudioSource.cs"
    lines: [100, 120]
    sha256: be50e974c4d4d363b344740609ff317841d7b417817df46aea2813c431b31c58
    licence: Apache-2.0
    note: "The Unity component's defaults (C#) - occlusion and transmission off, a single ray, volume-only transmission, one surface."
  - kind: code
    repo: resonance-audio/resonance-audio
    commit: 4556a46afd4ffae092aa281bfd072eb0279d3a29
    path: "resonance_audio/dsp/occlusion_calculator.cc"
    lines: [43, 50]
    sha256: c695c7416837a07d73ef91846cb263f06539b724eb5deaa392ccc9516326ac26
    licence: Apache-2.0
    note: "CalculateOcclusionFilterCoefficient (C++) - turns one occlusion number and the directivity into the coefficient of a low-pass filter."
  - kind: code
    repo: resonance-audio/resonance-audio
    commit: 4556a46afd4ffae092aa281bfd072eb0279d3a29
    path: "resonance_audio/graph/occlusion_node.cc"
    lines: [30, 41]
    sha256: 527bbdc158ef7ca10427353632b69db62b5e6c8117cd4457c0ef285d4605bce8
    licence: Apache-2.0
    note: "Smoothing of the occlusion number (C++) - each audio buffer keeps 0.75 of the remaining difference."
  - kind: code
    repo: resonance-audio/resonance-audio
    commit: 4556a46afd4ffae092aa281bfd072eb0279d3a29
    path: "resonance_audio/dsp/mono_pole_filter.cc"
    lines: [34, 57]
    sha256: 8bf92a16d9e0c94ea6973dbfaecc483e7e11e66817f8e9e2dc1cab4cc4151e9b
    licence: Apache-2.0
    note: "MonoPoleFilter::Filter (C++) - the one-pole low-pass that does the muffling."
  - kind: doc
    title: "Steam Audio Unity integration, Steam Audio Source settings"
    url: https://valvesoftware.github.io/steam-audio/doc/unity/source.html
related:
  - audio.biquad-filters
  - audio.distance-attenuation-doppler
  - audio.binaural-hrtf
  - audio.virtual-voices
  - audio.freeverb-reverb
  - geometry.bvh-build-traverse
  - ai.monster-senses
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-23
  review: unreviewed
updated: 2026-12-23
leave_alone:
  - "Fading with distance. Occlusion multiplies the level that the distance model gives and does not replace it."
  - "The level's collision geometry. The sound rays only read it."
---

## Inputs and assumptions

Occlusion means that something solid stands between the sound and the listener. Transmission is the part of the sound that comes through that solid thing anyway. A radio behind a brick wall is quieter, and it loses its treble before its bass, which is why it sounds muffled.

The method needs the positions of the listener and the sound, a radius for the sound in world units, and a way to cast rays against the level. Each surface that sound can pass through needs three numbers from 0 to 1, for the share that gets through at low, middle and high frequencies. The split used here is 800 Hz and 8 kHz.

It covers the straight path only. Sound that bends round a doorway or bounces off a far wall is a separate problem.

## Reference mechanism

Two open-source libraries show two sizes of answer. Steam Audio casts the rays and filters in three bands. Resonance Audio, whose repository is now archived, takes one occlusion number from the game and drives one simple filter.

**How much is in sight (Steam Audio).** The cheap test is a single ray, which gives 1 or 0. The better one gives the sound a size. Points are spread evenly through a ball around it. A point that the sound's own centre cannot see has poked through a wall or the floor, so it is thrown away. The occlusion value v is the share of the remaining points that the listener can see. Despite the name, 1 means fully clear and 0 means fully hidden.

**What the walls let through (Steam Audio).** This uses only the centre line. A ray from the listener finds the first surface, then a ray from the sound finds the first surface at its end, and the two take turns until they cross, find nothing, or reach the limit on surfaces. The three coefficients of every surface hit are multiplied together. A solid wall has a front and a back, so with two or more hits the square root of the product is taken, to avoid counting each wall twice.

**Putting them together.** For each band with transmission T, the level is v + (1 - v) x T. The visible share arrives untouched and the hidden share is cut by the wall. The loudest band is then taken out and multiplied into the overall volume, and the filter only has to shape the difference. No band is set lower than 0.0625 of the loudest, about 24 dB down. The filter is a low shelf, a peak and a high shelf in a row.

**Changing without clicks.** When the band levels change, Steam Audio runs both the old filters and the new ones for one buffer and fades across. The volume covers a quarter of the remaining distance in each buffer.

**The small version (Resonance Audio).** The game supplies an occlusion intensity x, where 0 is clear and larger is more blocked. The filter coefficient is 1 - d / (x + 1)^4, where d is how directly the sound and the listener face each other. A one-pole low-pass uses it: each output is the new sample blended with the previous output. The intensity itself is smoothed, keeping 0.75 of the remaining difference in each buffer.

## Data contract

Per surface material: three transmission values, low, middle and high, each 0 to 1. Per sound: position, radius, number of points, limit on surfaces. The result for each sound is one occlusion value and three transmission values, all 0 to 1, where 1 always means unchanged.

The ray work can run on the game thread at its own rate. The audio thread reads the latest result and does all the smoothing, so a late result delays a change but does not cause a click. Each playing sound keeps its own filter memory and previous levels.

## Implementation sequence

1. Give materials their three values. Start with a few: heavy wall, thin wall, glass, curtain.
2. Decide which objects block sound. Walls and closed doors usually do; characters, foliage and railings usually do not.
3. Spread the points through a unit ball once and reuse them for every sound.
4. For each sound, drop the points hidden from its centre and count how many of the rest the listener can see.
5. Follow the centre line and collect the transmission of the surfaces on it.
6. Mix the two in each band, take out the loudest band as volume, and limit the others.
7. Smooth the volume and fade between filter settings on the audio thread.
8. Apply the result to the direct sound. Send the room reverb from before this step if the echo should survive when the source is hidden.
9. Walk past a doorway slowly with a steady noise playing, and listen for steps.

## Pitfalls and failure modes

**The soft edge can still jump.** The points give a gradual value, but transmission looks only at the centre line. While that line is clear, T is 1 in every band, so the mix is 1 however many points are hidden. The moment the wall covers the centre, the level drops at once. In the test vectors the middle band goes from 0 to -6 dB in one step. Smoothing over a few buffers hides some of it. Tracing the walls along the line to a hidden point, instead of the centre, would be one way to avoid it; that is a suggestion, not something the cited code does.

**A higher surface limit is not always more accurate.** A single solid wall thicker than 2 cm gives its own coefficient with a limit of 1 or 2. With 3 or more, the third ray starts just inside the front face and finds the back face again, so three hits are multiplied and the square root leaves the wall counted one and a half times. Two walls with a limit of 2 come out as the average of the two in decibels, not their sum. A limit of 4 gives the right answer for two walls. These results come from a port with two-sided surfaces, as in the library's own ray tracer.

**A single ray flickers.** A lamp post or a passing character can switch the sound off and on. Use points, or leave thin objects out.

**Turning on occlusion alone gives silence.** Without transmission, a fully hidden sound has level 0. That suits a cut-off beam of noise and not a voice in the next room.

**The defaults do not muffle.** In Steam Audio's Unity component, both features start switched off, occlusion starts as a single ray, and transmission starts as one volume for all frequencies. The filtered version has to be chosen.

**Blocked is not the same as unreachable.** Around the corner of an open doorway, a real sound still arrives by bending and bouncing. Straight-line occlusion makes it as dull as if the door were shut. Keep some reverb, or add a path-based method, where this is noticeable.

**The voice limiter does not know.** If sounds are ranked by loudness to decide which ones play, rank them after occlusion, or hidden sounds take up slots.

**The library's numbers mean two things.** Its header calls transmission a fraction of energy, but the values are used directly as filter gains. A coefficient of 0.5 therefore lowers the level by 6 dB, not 3.

## Performance notes

The cost is rays. With n points and a limit of s surfaces, one sound takes at most 2n yes-or-no rays and s nearest-hit rays for each update. The first n, from the sound to its own points, give the same answer until the sound or the level moves, so they can be kept; the cited code repeats them. Sounds out of earshot need none. Updating a few sounds each frame in turn works well because the audio side smooths the result. No timing was measured for this card.

## Test vectors

Computed on 23 Dec 2026 with a JavaScript port of the cited rules. The libraries were not run. Wall A passes (0.5, 0.2, 0.05) and wall B (0.4, 0.1, 0.02), as low, middle and high.

Mixing, with wall A on the centre line:

| Occlusion value | Low | Middle | High |
| --- | --- | --- | --- |
| 1 | 0 dB | 0 dB | 0 dB |
| 0.75 | -1.16 dB | -1.94 dB | -2.36 dB |
| 0.5 | -2.50 dB | -4.44 dB | -5.60 dB |
| 0.25 | -4.08 dB | -7.96 dB | -10.83 dB |
| 0 | -6.02 dB | -13.98 dB | -26.02 dB |

At 0 the overall volume is 0.5 and the filter gains are 1, 0.4 and 0.1. With one volume for all bands, the factor is the plain average, 0.25.

Share of points in sight. Listener at (0, 0, 0), sound at (10, 0, 0), radius 1, and a wall from x = 5 to 5.2 that rises from far below up to a height h:

| h | 16 points | 64 points | 512 points |
| --- | --- | --- | --- |
| -0.4 | 15 | 61 | 491 |
| -0.1 | 11 | 42 | 325 |
| 0 | 7 | 31 | 255 |
| 0.1 | 6 | 22 | 176 |
| 0.4 | 0 | 1 | 13 |

The jump, with 16 points and wall A: at h = -0.1 the value is 11/16 but the centre line is clear, so every band is at 0 dB. At h = 0.1 the value is 6/16 and the bands are at -3.25, -6.02 and -7.82 dB.

Surface limit, walls 0.2 thick, with the sound 10 units away:

| Limit | One wall A | Walls A and B |
| --- | --- | --- |
| 1 | 0.5, 0.2, 0.05 | 0.5, 0.2, 0.05 |
| 2 | 0.5, 0.2, 0.05 | 0.447, 0.141, 0.032 |
| 3 | 0.354, 0.089, 0.011 | 0.316, 0.063, 0.007 |
| 4 | 0.354, 0.089, 0.011 | 0.2, 0.02, 0.001 |
| 8 | 0.354, 0.089, 0.011 | 0.126, 0.006, 0.0001 |

Multiplying A by B directly gives 0.2, 0.02, 0.001.

Single-filter version at 48 kHz, facing directly:

| Intensity | Coefficient | 200 Hz | 1 kHz | 4 kHz |
| --- | --- | --- | --- | --- |
| 0 | 0 | 0 dB | 0 dB | 0 dB |
| 0.5 | 0.8025 | -0.1 dB | -1.3 dB | -8.1 dB |
| 1 | 0.9375 | -0.7 dB | -7.1 dB | -18.1 dB |
| 2 | 0.9877 | -7.4 dB | -20.5 dB | -32.4 dB |

## Alternatives

One ray and one low-pass filter, with the cutoff eased over a fraction of a second, is enough for many games. Hand-placed zones, where a trigger in each room sets the muffling for sounds in other rooms, need no rays and are easy to tune. Rooms joined by doorways let a sound be heard from the doorway instead of through the wall, which handles corners well. A path length from a navigation grid gives a similar result on tile maps. Full simulation of bends and reflections costs far more and usually relies on data worked out in advance.
