---
id: engine.half-float-packing
title: Half-precision float packing
summary: Store a 32-bit float in 16 bits by keeping its sign, re-biasing its exponent into 5 bits and rounding its mantissa to 10 bits with a few integer operations, halving the memory of vertex data and buffers that need only about three digits.
domain: engine
tags:
  - quantization
  - fp16
  - compression
  - vertex-data
  - bit-twiddling
status: draft
diagram:
  file: half-float-packing.svg
  alt: "Left, a 32-bit float drawn as a row of bits split into sign (1), exponent (8) and mantissa (23), and below it a 16-bit half split into sign (1), exponent (5) and mantissa (10). Arrows show the sign bit moving across, the exponent losing a bias of 112, and the mantissa losing its low 13 bits after adding half of the last kept bit for rounding. Small notes mark the special cases: too small becomes zero, too big becomes infinity, NaN stays NaN. Right, the steps meshoptimizer follows."
demo:
  id: halffloat
  animated: true
references:
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/quantization.cpp
    lines:
      - 14
      - 35
    sha256: 543d471a31ded2e7603e6c275e5168aacabbf05048f386d08eb173dc53516fee
    licence: MIT
    note: meshopt_quantizeHalf - move the sign to bit 15, subtract the bias difference (112 = 127 - 15), add 1 shifted left 12 and shift right 13 to round to nearest; values below the smallest normal half become zero, exponent 16 or more becomes infinity (0x7c00), and every NaN becomes 0x7e00.
  - kind: code
    repo: zeux/meshoptimizer
    commit: 67a14bf4845963b35b67f857234ab3baf62260d9
    path: src/quantization.cpp
    lines:
      - 60
      - 78
    sha256: 789120f7ba60a6a7e1acc081b0bc7a7175c8b824ba95948af80419807758d0d0
    licence: MIT
    note: meshopt_dequantizeHalf - move the sign back to bit 31, add the bias difference to the exponent and shift left 13; half denormals become zero, and the all-ones exponent (infinity or NaN) gets the bias added a second time so it lands on 255, keeping the NaN payload.
  - kind: doc
    title: Microsoft Direct3D documentation, floating-point rules (16-bit float format)
    url: https://learn.microsoft.com/en-us/windows/win32/direct3d10/d3d10-graphics-programming-guide-resources-float-rules
  - kind: doc
    title: meshoptimizer README, vertex quantization
    url: https://github.com/zeux/meshoptimizer#vertex-quantization
related:
  - rendering.octahedral-normal-encoding
  - geometry.mesh-compression-edgebreaker
  - networking.bit-packing-serialization
  - rendering.bc1-block-compression
  - geometry.vertex-cache-optimization
  - animation.clip-compression-bit-rates
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A 32-bit IEEE-754 float (1 sign bit, 8 exponent bits with bias 127, 23 mantissa bits) to be stored as a 16-bit IEEE half (1 sign bit, 5 exponent bits with bias 15, 10 mantissa bits). GPUs read halves natively as vertex attributes and texture formats. meshoptimizer's converter assumes the value can lose tiny numbers: its header says it flushes denormals to zero, rounds to nearest, covers magnitudes from about 6e-5 to 65504 and has a worst relative error of about 5e-4.

## Reference mechanism

A float's bits read as an integer are ordered like the number's magnitude, which lets the conversion work with integer arithmetic. meshoptimizer takes the bits, moves the sign bit down from position 31 to 15, and keeps the other 31 bits (exponent and mantissa) together. Converting the exponent means changing the bias from 127 to 15, so it subtracts 112 shifted into the exponent field. The mantissa has to drop its low 13 bits; adding 1 shifted left 12 (half of the lowest kept bit) before shifting right by 13 makes that a round-to-nearest. Because exponent and mantissa sit side by side, a mantissa that rounds up past its top simply carries into the exponent, which is correct.

Three comparisons on the original bits then fix the edge cases. If the exponent is below the smallest normal half (exponent minus 14), the result is zero, so tiny values and half denormals are flushed. If the exponent is 16 or more, the result is infinity, 0x7c00. If the bits are above infinity, the input was NaN and the result is the quiet NaN 0x7e00. The sign is ORed back in.

Going back, the sign moves up to bit 31, the bias difference is added to the exponent and everything shifts left 13, padding the mantissa with zeros. Half denormals become zero. For infinity and NaN (half exponent all ones) the bias is added a second time so the exponent becomes 255, the float infinity or NaN, and the NaN payload is kept.

## Data contract

In: one float. Out: one 16-bit integer holding the half's bits. Exact for integers up to 2048 and for any value whose mantissa fits in 10 bits within range; otherwise the nearest half. Relative error at most about 5e-4 for normal values. Values of magnitude 65520 or more become infinity, values below about 6.1e-5 become (signed) zero, NaN stays NaN.

## Implementation sequence

1. Reinterpret the float's bits as an unsigned 32-bit integer.
2. Extract the sign as bit 15 and the remaining 31 bits.
3. Subtract 112 from the exponent field, add the rounding bit and shift right by 13.
4. Replace the result with zero, infinity or quiet NaN when the original exponent was too small, too large or NaN.
5. OR in the sign and store the 16 bits.
6. On the GPU, declare the attribute or texture format as half and let the hardware expand it; on the CPU, reverse with the dequantize steps.

## Pitfalls and failure modes

World-space positions lose precision fast: at 1000 units the step between halves is 0.5, so store positions relative to a mesh or chunk origin, or use integer quantization instead. Flushing denormals to zero means values below about 6e-5 vanish, which can matter for very dark HDR colours or small weights. Sums and repeated updates in half precision drift; compute in 32 bits and only store halves. Do not write NaN or infinity into vertex data by accident: they survive the round trip. JavaScript has Math.f16round and Float16Array only in recent engines, so check support before relying on them.

## Performance notes

A handful of integer operations and three selects per value, with no branches, so it vectorises well when packing large buffers. Halving a vertex stream or render target halves its memory and bandwidth. No timings were taken for this card.

## Test vectors

Computed by running the meshoptimizer steps. 1.0 becomes 0x3c00 and returns as 1.0. -2.0 becomes 0xc000. 0.1 becomes 0x2e66, which reads back as 0.0999755859375. 0.333333 becomes 0x3555, read back as 0.333251953125. 65504 becomes 0x7bff (the largest half). 70000 becomes 0x7c00, infinity. 0.00001 becomes 0x0000, flushed to zero.

## Alternatives

Fixed-point normalised integers (16-bit unorm or snorm) give uniform precision over a known range, which suits positions within a bounding box and texture coordinates. Octahedral encoding packs unit normals into two small numbers. Shared-exponent formats such as RGB9E5 pack HDR colours in 32 bits. meshoptimizer's quantizeFloat keeps 32-bit storage but zeroes low mantissa bits so later compression works better.
