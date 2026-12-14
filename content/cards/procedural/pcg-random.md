---
id: procedural.pcg-random
title: PCG32 random number generator
summary: A tiny, fast, seedable random number generator for procedural content and simulations - a 64-bit linear congruential step whose output is scrambled by a shift, xor and data-dependent rotation so the low-quality bits never reach you.
domain: procedural
tags:
  - random
  - rng
  - seeding
  - determinism
  - lcg
status: draft
diagram:
  file: pcg-random.svg
  alt: Left, a 64-bit state box feeding two paths. One path multiplies by 6364136223846793005 and adds an odd increment to make the next state. The other takes the old state, xors it with itself shifted right by 18, shifts right by 27 to keep 32 bits, then rotates right by the top 5 bits of the state, giving the 32-bit output. A note says the top bits of an LCG are the good ones, so they choose the rotation. Right, the steps of pcg32_random_r and the seeding and bounded-number rules.
demo:
  id: pcg
  animated: true
references:
  - kind: code
    repo: imneme/pcg-c-basic
    commit: bc39cd76ac3d541e618606bcc6e1e5ba5e5e6aa3
    path: pcg_basic.c
    lines:
      - 42
      - 49
    sha256: 7a503cacee35ae10feaa66ebeb3f76cb0c65a7522f0517c44d976afbee820410
    licence: Apache-2.0
    note: Seeding. Increment = (initseq << 1) | 1 so it is always odd; state starts at 0, step once, add initstate, step again.
  - kind: code
    repo: imneme/pcg-c-basic
    commit: bc39cd76ac3d541e618606bcc6e1e5ba5e5e6aa3
    path: pcg_basic.c
    lines:
      - 60
      - 67
    sha256: 1aef0b76c77889a0243d1865f675ee07a40fec7cd6c4a1798f5eaabb820226ea
    licence: Apache-2.0
    note: pcg32_random_r. state = old x 6364136223846793005 + inc; output = rotate-right(((old >> 18) ^ old) >> 27, old >> 59) - the XSH-RR output function.
  - kind: code
    repo: imneme/pcg-c-basic
    commit: bc39cd76ac3d541e618606bcc6e1e5ba5e5e6aa3
    path: pcg_basic.c
    lines:
      - 79
      - 109
    sha256: acc7ed95d8cadeadc1ae9f188350adde70238f83947a69c993137f328b0a493e
    licence: Apache-2.0
    note: Unbiased bounded numbers. threshold = -bound % bound (that is 2^32 mod bound in 32-bit maths); redraw while r < threshold, then return r % bound.
  - kind: doc
    title: O'Neill, PCG - A Family of Simple Fast Space-Efficient Statistically Good Algorithms for Random Number Generation (Harvey Mudd College, HMC-CS-2014-0905)
    url: https://www.pcg-random.org/pdf/hmc-cs-2014-0905.pdf
  - kind: doc
    title: PCG, download page (pcg-c-basic and other implementations)
    url: https://www.pcg-random.org/download.html
related:
  - procedural.poisson-disk-sampling
  - procedural.wave-function-collapse
  - networking.rollback
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A seed (and optionally a stream number) chosen by the game, for example from a world seed and a chunk coordinate. Used wherever results must be repeatable: world and level generation, loot tables, AI choices in a replay or lockstep game, and test fixtures. Not for anything secret: PCG is not a cryptographic generator.

## Reference mechanism

A linear congruential generator (LCG) updates a number with state = state x a + c. It is fast and has a full period when chosen well, but its low bits are weak: the lowest bit simply alternates, and each higher bit has a longer but still short cycle. O'Neill's PCG paper keeps the cheap LCG step for the state and adds an output function that permutes the state before returning it, so the weak bits are hidden and the strong top bits do the work.

`pcg32_random_r` in pcg-c-basic does exactly this. It saves the old 64-bit state, advances the state with multiplier 6364136223846793005 and the generator's increment, then builds the 32-bit output from the old state: xor it with itself shifted right by 18, shift right by 27 to keep 32 bits, and rotate those bits right by the top 5 bits of the state (old >> 59). The rotation amount comes from the best bits of the LCG, and it varies from call to call, which breaks up the patterns in the lower bits. The demo prints this as XSH-RR (xorshift high, random rotation): 32-bit outputs, period 2^64, 2^63 streams and 16 bytes of state. Seeding sets the increment to (initseq << 1) | 1, which keeps it odd as an LCG with a power-of-two modulus needs for a full period, and each different increment gives a different stream. The state starts at 0, is stepped once, has the seed added and is stepped again. `pcg32_boundedrand_r` returns an unbiased number below a bound by rejecting outputs below 2^32 mod bound (computed as -bound % bound in 32-bit arithmetic) before taking the remainder.

## Data contract

State: two 64-bit integers (state and odd increment). Seed: (initstate, initseq). Out: one uint32 per call; bounded integers in [0, bound); floats by scaling, for example output x 2^-32 for [0, 1). The same seed and stream always give the same sequence on every platform.

## Implementation sequence

1. Store {state, inc} as unsigned 64-bit; in JavaScript use BigInt or two 32-bit halves.
2. Seed: inc = (seq << 1) | 1; state = 0; step; state += seed; step.
3. Step: old = state; state = old x 6364136223846793005 + inc (mod 2^64).
4. Output: x = ((old >> 18) ^ old) >> 27 truncated to 32 bits; r = old >> 59; return rotate-right(x, r).
5. Bounded: threshold = (2^32 - bound) mod bound; loop until r >= threshold; return r mod bound.
6. Give each independent system (or chunk) its own generator via its own seed or stream, so adding a call in one place does not shift every other result.

## Pitfalls and failure modes

Do not use r % bound without the rejection step: for bounds that do not divide 2^32 the low results come up slightly more often. Sharing one global generator across systems makes results depend on call order, which breaks replays and determinism when code changes. Seeding neighbouring chunks with seed + 1, seed + 2 and so on gives different but related starting points; hashing the coordinate into the seed or using separate streams is safer. Floats made by dividing by 2^32 can round up to exactly 1.0 in single precision, so use the top 24 bits for floats. JavaScript numbers cannot hold 64-bit products exactly; plain Number maths silently gives a different sequence. Not suitable for passwords, tokens or anything an attacker could predict.

## Performance notes

One 64-bit multiply and add, a few shifts and xors, and a rotate per 32-bit output, with 16 bytes of state, so millions of generators (one per chunk or entity) are affordable. The bounded function usually needs a single draw; the source notes that, averaged over bounds, it needs just one iteration about 82.25% of the time. No timings were taken for this card; the PCG paper compares speed and statistical quality against other generators.

## Test vectors

pcg-c-basic's own `pcg32-demo`, built from the cited commit and run on 14 Dec 2026, seeds with initstate 42 and initseq 54 and prints the first six outputs 0xa15c02b7, 0x7b47f409, 0xba1d3330, 0x83d2f293, 0xbfa4784b, 0xcbed606e (the demo's round 1). The card's JavaScript demo reproduces these exactly with BigInt arithmetic.

## Alternatives

Xorshift and xoshiro families, also small and fast with different trade-offs. Platform generators such as Math.random, which cannot be seeded and differ between engines. Stateless hashes of (seed, x, y), such as those used inside noise functions (procedural.noise-simplex), when you need a random value at a coordinate without stepping a sequence. Cryptographic generators when output must be unpredictable.
