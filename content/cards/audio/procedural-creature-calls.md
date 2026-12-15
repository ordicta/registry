---
id: audio.procedural-creature-calls
title: Procedural bird and insect calls
summary: "Synthesise a living soundscape from code: each species is a small recipe of tones with pitch sweeps, harmonics and envelopes, rendered into sample buffers from a seed, then scheduled in bouts and layered over insect beds."
domain: audio
tags:
  - procedural-audio
  - synthesis
  - ambience
  - web-audio
  - nature
  - discovered-via-blueprintbin
status: draft
diagram:
  file: procedural-creature-calls.svg
  alt: 'Outline of Procedural bird and insect calls. Left: the 6 steps of the implementation sequence in order, from "Write a tone renderer that integrates phase from a frequency function and applies an envelope and harmonics" to "Change the mix with time of day or player location". Right: the implementation it describes: Jungle Trail soundscape (StarKnightt/jungle-trail). Bottom: the main cost note.'
references:
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/bakeWorker.js
    lines:
      - 21
      - 35
    sha256: d9b56acb894269d7e8d4e835bdef6ba6e4d2c4b1cdec43a3e4fb1a75e7a32ac1
    licence: MIT
    note: bankJobs in bakeWorker.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/bank.js
    lines:
      - 20
      - 56
    sha256: e84a4631f2ef8c186d20f639bcb4945446637eed71a1159aea54dace67c90ce7
    licence: MIT
    note: DEFAULT_SEED in bank.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/birds.js
    lines:
      - 20
      - 66
    sha256: 9f6428fed6f7eee83986e05f7476aaf08825beb6be37243eee02ec3805cbab62
    licence: MIT
    note: addTone in birds.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/birds.js
    lines:
      - 68
      - 113
    sha256: 4359a953decf22523d797025caaaf6062d1a4766051e92492de5724ecda93b4c
    licence: MIT
    note: chirper in birds.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/birds.js
    lines:
      - 115
      - 160
    sha256: 8bd9cedc04dc7514674eeea38974633620cb856b27400a2951b5caf570a7ac14
    licence: MIT
    note: SPECIES in birds.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/birds.js
    lines:
      - 168
      - 219
    sha256: ddcb4ad15baa6ac744a587845d2664f99965a99a9e7e50debce24ac391d476da
    licence: MIT
    note: boutSeq in birds.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/insects.js
    lines:
      - 23
      - 53
    sha256: 657b43dbe5a4efd1e5a3234a8c6da54e67739825a959626ab6260787ac31ade4
    licence: MIT
    note: renderCicadaBed in insects.js
  - kind: code
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    path: src/audio/insects.js
    lines:
      - 65
      - 93
    sha256: 43d8fa8dc0e3fe0c6c6ea7079a27b8cbe94398e1bbce01126463d1b6e5aa7b27
    licence: MIT
    note: renderCricketBed in insects.js
implementations:
  - id: starknightt-jungle-trail
    variant: Jungle Trail soundscape
    repo: StarKnightt/jungle-trail
    commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
    tech: JavaScript
    licence: MIT
    summary: Jungle Trail renders bird calls and insect beds into buffers in a worker from seeded recipes (hooting, chirping and other species, cicada and cricket beds), then schedules bouts of calls around the listener with a Web Audio graph.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/bakeWorker.js
        lines:
          - 21
          - 35
        sha256: d9b56acb894269d7e8d4e835bdef6ba6e4d2c4b1cdec43a3e4fb1a75e7a32ac1
        licence: MIT
        note: bankJobs in bakeWorker.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/bank.js
        lines:
          - 20
          - 56
        sha256: e84a4631f2ef8c186d20f639bcb4945446637eed71a1159aea54dace67c90ce7
        licence: MIT
        note: DEFAULT_SEED in bank.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/birds.js
        lines:
          - 20
          - 66
        sha256: 9f6428fed6f7eee83986e05f7476aaf08825beb6be37243eee02ec3805cbab62
        licence: MIT
        note: addTone in birds.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/birds.js
        lines:
          - 68
          - 113
        sha256: 4359a953decf22523d797025caaaf6062d1a4766051e92492de5724ecda93b4c
        licence: MIT
        note: chirper in birds.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/birds.js
        lines:
          - 115
          - 160
        sha256: 8bd9cedc04dc7514674eeea38974633620cb856b27400a2951b5caf570a7ac14
        licence: MIT
        note: SPECIES in birds.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/birds.js
        lines:
          - 168
          - 219
        sha256: ddcb4ad15baa6ac744a587845d2664f99965a99a9e7e50debce24ac391d476da
        licence: MIT
        note: boutSeq in birds.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/insects.js
        lines:
          - 23
          - 53
        sha256: 657b43dbe5a4efd1e5a3234a8c6da54e67739825a959626ab6260787ac31ade4
        licence: MIT
        note: renderCicadaBed in insects.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/insects.js
        lines:
          - 65
          - 93
        sha256: 43d8fa8dc0e3fe0c6c6ea7079a27b8cbe94398e1bbce01126463d1b6e5aa7b27
        licence: MIT
        note: renderCricketBed in insects.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/insects.js
        lines:
          - 101
          - 150
        sha256: e9888268a52a927219ec61f17751104abad90f820705adb6e3957f9f3c9550c7
        licence: MIT
        note: renderKatydid in insects.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/insects.js
        lines:
          - 158
          - 194
        sha256: 8780bdc9804ae8695ad161a6d5500b96f97394d6a813eb7a47392c6027febe1e
        licence: MIT
        note: makeInsectEvents in insects.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 37
          - 46
        sha256: 3029a0297a3f47c662774bc7f1672e36049002dc510ff8c0b15395efa486d6aa
        licence: MIT
        note: HORIZON in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 58
          - 83
        sha256: 8e3824ff8ef8737f5435c76c3b01c675b9b1dea92f654b7e4a707f1f105fc755
        licence: MIT
        note: makeGesture in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 142
          - 163
        sha256: f97e2a069ed7aa7b51d3037c242a6db448c671cac8c26c57696db2c137bb5da9
        licence: MIT
        note: _birdSched in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 187
          - 225
        sha256: 62a6cefd36059c0e523bb08f0afd26f18f8d5894cfc085b8973754c9f558f10c
        licence: MIT
        note: _bake in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 228
          - 253
        sha256: 04d3d94ea8166a2ff4753e18796c2428e781f17651cf7cdad5dbb8a459a5f578
        licence: MIT
        note: _bakeInWorker in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 255
          - 288
        sha256: 373405d45e0979bc14adcdabfb3518fe0577f6cb48e8516eea0b3db0a44763fb
        licence: MIT
        note: _buildGraph in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 365
          - 407
        sha256: 33c7389117481df65cdeea4c679b38c70b3ef193c6946bd7a1dd32d8a6391b06
        licence: MIT
        note: _controlTick in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 447
          - 490
        sha256: deaa7357d0d115cd3e74f3c2fdce5629797d2b0de74eff2e3fbfc229c309aba8
        licence: MIT
        note: _spawnBird in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 492
          - 513
        sha256: f543d8a284b4808e8bd34a1e09c3ccd2e8ea2104db70c77d9750231416b7bfda
        licence: MIT
        note: _spawnOneShotAt in engine.js
      - kind: code
        repo: StarKnightt/jungle-trail
        commit: 89820b205d515dbbc1fc084b532d5d7e289ab5b1
        path: src/audio/engine.js
        lines:
          - 573
          - 600
        sha256: dbe8bf5c5ab266573147a5c0132dec7f82cca5249f801a378ab757b1c6164271
        licence: MIT
        note: setPaused in engine.js
related:
  - audio.binaural-hrtf
  - procedural.name-generation
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The mixer and the rest of the soundscape. Calls are baked buffers played through the existing audio path."
  - "Game logic and spawning. The soundscape only listens to where creatures are."
---

## Inputs and assumptions

A sample rate and a seed. A list of species recipes with parameter ranges. A scheduler that knows the time of day and listener position. Web Audio (or any audio engine that can play buffers with gain and panning).

## Reference mechanism

The core building block adds one tone into an output buffer: given a start time, a duration, a function giving frequency over the normalised time u from 0 to 1, an envelope function and a list of harmonics with relative amplitudes, it integrates the phase sample by sample so frequency sweeps stay continuous and sums the harmonics. Species are recipes built on that. The hooter makes a low double hoot near 520 to 600 Hz that falls about 13% over each note, with faint second and third harmonics, which is what makes it sound like a throat rather than a test tone. The chirper makes two or three short bright chirps near 1.7 to 2 kHz that rise exponentially, because pitch is perceived logarithmically and a linear sweep sounds like a slide whistle. Every random choice (exact pitch, durations, gaps, number of chirps) comes from a generator seeded per call, so a bank of variations can be baked deterministically. Insect beds are longer textures (cicada drones, cricket pulses, katydid rasps) rendered the same way. Rendering happens in a worker so the main thread never stalls, and an engine schedules bouts: a species calls several times with natural gaps, from a position around the listener, while beds loop underneath with slow gain changes.

## Data contract

addTone(out, sampleRate, start, duration, freq(u), env(u), harmonics[[n, amp]]). Species recipe: (sampleRate, rng) returns Float32Array. Bank: species x variations of baked buffers keyed by seed. Scheduler: per species bout sequence (count, gaps), position, gain; beds with crossfades.

## Implementation sequence

1. Write a tone renderer that integrates phase from a frequency function and applies an envelope and harmonics.
2. Describe each species as a recipe of tones with seeded parameter ranges.
3. Bake several variations per species into buffers in a worker at load time.
4. Render longer insect beds and loop them with crossfades.
5. Schedule calls in bouts with random gaps and positions around the listener, panned and attenuated.
6. Change the mix with time of day or player location.

## Pitfalls and failure modes

Computing phase as frequency times time instead of integrating causes clicks and wrong pitches during sweeps. Pure sine tones sound synthetic; add small harmonics and vibrato. Linear pitch sweeps sound cartoonish; sweep exponentially. Using Math.random makes the soundscape impossible to reproduce for bug reports; seed everything.

## Performance notes

Baking a bank of short calls takes milliseconds per call in a worker; playback is ordinary buffer playback. Memory is a few seconds of audio per variation. No numbers were measured for this card.

## Test vectors

A tone with constant frequency 440 Hz over 1 s at 48 kHz has 440 zero crossings upward. The hooter's second note starts after one note duration plus the gap. The same seed produces a bit-identical buffer.

## Alternatives

Recorded sample libraries sound most natural but repeat and take space. Physical models of syrinx and vocal tracts are more realistic but complex. Granular synthesis from a few recordings gives variety with less code.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: StarKnightt/jungle-trail (MIT), read at the pinned commits above. This card is the registry's own description of that code.
