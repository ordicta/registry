---
id: audio.virtual-voices
title: Virtual voices and voice stealing
summary: Let a game start far more sounds than the mixer can afford by keeping every playing sound as a cheap virtual voice, mixing only the loudest few per buffer, and stealing the oldest unprotected voice when even the virtual slots run out.
domain: audio
tags:
  - voice-management
  - mixing
  - priority
  - audio-engine
  - budget
status: draft
diagram:
  file: virtual-voices.svg
  alt: Left, a row of twelve voice slots, each drawn as a bar whose height is its overall volume. Two are marked must tick and sit first in the active list; the remaining ones are sorted by volume and the loudest fill the rest of a budget of six active voices, drawn highlighted, while the quiet ones are drawn faded as virtual. Below, a full table where a new sound arrives and replaces the slot holding the oldest unprotected voice, shown by its play index. Right, the steps used to rebuild the active list and to find a slot.
demo:
  id: vvoice
  animated: true
references:
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud.cpp
    lines:
      - 1966
      - 2053
    sha256: 9877fc82962f782c51fb0908b394f38ba4a07bcc22ea493543bc673724ae4be2
    licence: Zlib
    note: Choosing the active voices - gather every voice that is neither paused nor inaudible (or that must keep ticking), put the must-tick voices first, return early if they all fit, otherwise run a partial quicksort on overall volume so the loudest fill the remaining active slots.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud_core_getters.cpp
    lines:
      - 309
      - 337
    sha256: 1688ec36c4130c19d82052f968f5d79cac29eafdc129413abd8455c54161faed
    licence: Zlib
    note: Finding a slot for a new sound - take the first empty virtual slot; if none is empty, stop the unprotected voice with the lowest play index (the oldest one started) and reuse its slot.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud_core_3d.cpp
    lines:
      - 344
      - 357
    sha256: 0d03d68a72c8b70be940a194f8b67ea3006c71f18d594c98d477ce9edb346381
    licence: Zlib
    note: After the 3D update, a voice whose overall volume is below 0.001 is flagged inaudible, and stopped at once if it was set to be killed when inaudible.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud_core_voiceops.cpp
    lines:
      - 148
      - 152
    sha256: afdc7f6093933f068e0bfd722352ff23e51757f78b7fc4f150d107fa7a2c93b4
    licence: Zlib
    note: The volume used for ranking - overall volume = the volume the game set x the 3D distance volume.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud.cpp
    lines:
      - 1614
      - 1621
    sha256: f3dcf97e7b075bb68fc4277d58ba49e3d6efac04773ce4339a3163828f8ce8ae
    licence: Zlib
    note: The mixer only walks the active list and skips voices that are paused or inaudible.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: src/core/soloud.cpp
    lines:
      - 167
      - 167
    sha256: 67ecdd382d0fe8280f808b496826be6bd53b01cca4c2970166e7ca713fc58732
    licence: Zlib
    note: The default number of actively mixed voices is 16.
  - kind: code
    repo: jarikomppa/soloud
    commit: e82fd32c1f62183922f08c14c814a02b58db1873
    path: include/soloud.h
    lines:
      - 89
      - 89
    sha256: 606c77f97edf29d79cf8e6af22ee712696bb9538581b1ba8cd3ca92b271659a0
    licence: Zlib
    note: The number of virtual voice slots is 1024.
  - kind: doc
    title: SoLoud documentation source, Voice Management (at the pinned commit)
    url: https://github.com/jarikomppa/soloud/blob/e82fd32c1f62183922f08c14c814a02b58db1873/docsrc/voicemanagement.mmd
  - kind: doc
    title: SoLoud documentation, Voice Management
    url: https://solhsa.com/soloud/voicemanagement.html
related:
  - audio.node-graph-mixing
  - audio.distance-attenuation-doppler
  - audio.lookahead-scheduling
  - engine.frame-budgeted-work
  - audio.freeverb-reverb
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-23
leave_alone:
  - "The volume the game set for each sound. Ranking uses a separate figure, that volume times the distance volume."
  - "Voices marked as protected, which are never stopped to make room for a new sound."
  - "Voices that miss the mixed set. They keep their slot and are not stopped unless they were set to stop when inaudible."
---

## Inputs and assumptions

In a busy scene a game may ask for hundreds of sounds at once: every footstep, bullet, rain drop and torch crackle. Mixing each one (reading, resampling, filtering and adding its samples) costs CPU time on the audio thread, and most of them are too quiet or far away to hear among the loud ones. Virtual voices separate "this sound is playing" from "this sound is being mixed". The game may start up to a large number of voices (SoLoud allows 1024 by default); each audio buffer, only a small set of them (16 by default, adjustable) is actually mixed. Inputs: for each playing voice, the volume the game set and the volume from 3D distance, plus flags that say what to do when it cannot be heard. It assumes that volume is a fair stand-in for how much a sound matters, which is true for most effects but not for dialogue.

## Reference mechanism

Every playing sound owns a slot in a fixed table of virtual voices. When the game starts a new sound, SoLoud takes the first empty slot. If the table is full, it steals one: it scans for the voice with the lowest play index, a counter given to each sound when it starts, so the lowest is the oldest, skipping any voice the game marked as protected. That voice is stopped and its slot reused. If every voice is protected, no slot is found and the play call reports an error.

The table changes whenever a sound starts, stops, pauses or changes volume, and before the next buffer is mixed the engine rebuilds the list of active voices. It gathers every voice that is not paused and not flagged inaudible, plus any voice marked "must tick" (sounds whose timing matters, such as speech, which must keep advancing even when they cannot be heard; buses are marked this way by default). Must-tick voices are moved to the front of the list. If the total fits within the active limit, all of them are mixed. Otherwise the rest are ordered by overall volume (the set volume times the 3D distance volume) with a partial quicksort that stops once the loudest voices fill the remaining slots; it does not waste time fully ordering the quiet ones. Only voices on that list are mixed. A voice that drops off the list is not stopped; it simply stops being heard until it ranks high enough again.

Separately, the 3D update marks a voice inaudible when its overall volume falls below 0.001. What happens next is chosen per sound. By default the voice waits, frozen where it was, and carries on when it becomes audible again, which suits looping ambience. A sound set to keep ticking keeps advancing its position in time so it stays in sync. A sound set to be killed when inaudible is stopped at once, which suits one-shot effects such as a gun firing every few seconds: otherwise many paused copies would pile up and all resume together when the player walks close.

## Data contract

Per virtual voice: the sound instance, a play index (a counter value given at start), the set volume, the 3D volume and their product, and flags for paused, protected, inaudible, must tick when inaudible and kill when inaudible. Engine state: the voice table (1024 slots by default), the active list and its count, the maximum active count (16 by default), a dirty flag that triggers a rebuild, and the next play index. Output each buffer: the indices of the voices to mix.

## Implementation sequence

1. Keep a fixed table of voice slots and a counter that gives each new sound its play index.
2. Start: use the first empty slot; if none, stop the unprotected voice with the lowest play index and reuse it; if all are protected, refuse.
3. Whenever a voice starts, stops, pauses or changes volume, set a dirty flag.
4. After each 3D update, compute overall volume = set volume x distance volume; below a small threshold, flag the voice inaudible and stop it if its policy is kill.
5. Before mixing a buffer, if dirty: list the voices that are playing and audible, or must tick; put must-tick voices first.
6. If the list is longer than the active limit, partly sort the rest by overall volume so the loudest fill the remaining slots.
7. Mix only the active list; advance the time of inaudible must-tick voices without mixing their sound.
8. Show the active count and the virtual count in a debug overlay; a count stuck at the limit means sounds are being dropped.

## Pitfalls and failure modes

Ranking by volume alone can drop an important quiet sound (a heartbeat, a distant objective cue) in favour of loud filler; protect it, mark it must tick, or add a priority value to the sort. Too many must-tick voices can fill the whole active budget, leaving no room for the loudest sounds; SoLoud's code gives up sorting in that case. A voice moving in and out of the active list makes an audible pop unless the mixer fades its gain, and a frozen ambience loop that resumes from the old position can sound out of place. Stealing the oldest voice is simple, but a long music or dialogue voice is often the oldest; protect those. The ranking ignores panning and bus volumes, so a sound on a muted bus can still take an active slot. Rebuilding the list on every small volume change costs time when hundreds of voices fade at once.

## Performance notes

The mixing cost scales with the active limit, not with the number of sounds started. Building the list is one pass over the occupied part of the voice table plus a partial sort of the candidates; stealing is one pass over the table. The SoLoud documentation notes that a higher active limit costs more processing power and lets the player hear more sounds at once. No measured numbers.

## Test vectors

Selection, from a JavaScript model of SoLoud's rules run on 15 Dec 2026: ten voices with overall volumes 0.9, 0.05, 0.6, 0.3, 0.0009, 0.75, 0.2, 0.4, 0.1 and 0.55 (indices 0 to 9) and an active limit of 4 give the active set 0, 5, 2, 9. Marking voice 1 as must tick gives 1, 0, 5, 2: voice 1 takes a slot first even though it is quiet, and the quietest of the previous four (voice 9) is dropped. Stealing, worked from the code: with every slot full, play indices 7, 3, 9, 4 in slots 0 to 3 and the voice in slot 1 protected, a new sound stops the voice in slot 3 (play index 4, the oldest unprotected) and takes that slot.

## Alternatives

Hard voice limits per sound type (at most four footsteps at once, stealing the quietest or the oldest of that type): simple and predictable, and often layered on top of virtual voices. Priority numbers set by designers, used as the first sort key with volume as the second; middleware such as FMOD and Wwise exposes this. Distance culling (never start sounds beyond a range): saves the start cost too but cannot bring a sound back when the player approaches. Mixing every voice: fine for small games with few sounds.
