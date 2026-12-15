---
id: animation.clip-compression-bit-rates
title: Compressing animation with segments, ranges and error-driven bit rates
summary: Cut a clip into short segments, rescale each bone's values to fill 0 to 1 inside its own range, then lower every track's bit count only while the error measured at the end of the bone chain stays below a limit.
domain: animation
tags:
  - animation
  - compression
  - quantisation
  - skeleton
  - memory
  - discovered-via-blueprintbin
status: draft
diagram:
  file: clip-compression-bit-rates.svg
  alt: "Outline of Compressing animation with segments, ranges and error-driven bit rates. Left: the 6 steps of the implementation sequence in order, from \"Mark constant and default tracks and store them as one value or none\" to \"For each bone in hierarchy order, lower its bit rate one step at a time, measure the largest object-space error over the segment's samples, and keep the last rate that stayed under the limit\". Right: the implementation it describes: ACL transform compression (nfrechette/acl). Bottom: the main cost note."
references:
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/segment.transform.h
    lines:
      - 65
      - 124
    sha256: 2b0358bed941a92796570660a42f3489295861bdc2332a849bb76dd5fda136a1
    licence: MIT
    note: split_samples_per_segment in segment.transform.h
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/segment.transform.h
    lines:
      - 130
      - 177
    sha256: d6212927347c0d9e115f556cbd43c9c3100de848021f8820617a81351180e788
    licence: MIT
    note: segment_streams in segment.transform.h
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/normalize.transform.h
    lines:
      - 201
      - 238
    sha256: 0775decea2407580ab28beb24695ebc17444ba82a0711a60f56085661f787584
    licence: MIT
    note: normalize_sample in normalize.transform.h
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/quantize.transform.h
    lines:
      - 1194
      - 1221
    sha256: a7c2d5d02e1f95f43d066d0a7372e60ed061722428220f04f4f8b15d2e83f6d1
    licence: MIT
    note: max_error_sq in quantize.transform.h
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/quantize.transform.h
    lines:
      - 1681
      - 1706
    sha256: a5c2d5772a0a8030904584c9600725336bc5dbd6cecf8eb75946abf5873daa0e
    licence: MIT
    note: initialize_bone_bit_rates_v2 in quantize.transform.h
  - kind: code
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    path: includes/acl/compression/impl/bit_rate_policies.transform.h
    lines:
      - 358
      - 410
    sha256: 32052f6167670f5c7aa68d73d3a4c3c6ad6ea3aa72e51e2b513db449dfcc4881
    licence: MIT
    note: measure_chain in bit_rate_policies.transform.h
implementations:
  - id: nfrechette-acl
    variant: ACL transform compression
    repo: nfrechette/acl
    commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
    tech: C
    licence: MIT
    summary: ACL splits a clip into segments of roughly equal length, stores each animated track as values normalised to the segment's own min and extent, keeps constant tracks as a single value, starts every animated track at the highest bit rate and searches downwards while the object-space error of the skeleton stays under a threshold.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/segment.transform.h
        lines:
          - 65
          - 124
        sha256: 2b0358bed941a92796570660a42f3489295861bdc2332a849bb76dd5fda136a1
        licence: MIT
        note: split_samples_per_segment in segment.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/segment.transform.h
        lines:
          - 130
          - 177
        sha256: d6212927347c0d9e115f556cbd43c9c3100de848021f8820617a81351180e788
        licence: MIT
        note: segment_streams in segment.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/segment.transform.h
        lines:
          - 203
          - 260
        sha256: e2dc4d309a69359e3c985b09fc1a99814dce226dd8fd5bb9cc5f335ef4fd7ec1
        licence: MIT
        note: constant_translation in segment.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 106
          - 143
        sha256: 575514d406b2537efc99ba7ce217c5c08647586d163b334e659575099186ee2f
        licence: MIT
        note: extract_clip_bone_ranges in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 145
          - 199
        sha256: 8ee15f1d51f8b93562e04b831eeed631ac02420d1e2b7e52d9b9c2c90a5f7ecf
        licence: MIT
        note: fixup_range in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 201
          - 238
        sha256: 0775decea2407580ab28beb24695ebc17444ba82a0711a60f56085661f787584
        licence: MIT
        note: normalize_sample in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 250
          - 289
        sha256: 338f437253027dbd25352f9b0942c1877b44b6b4215f3bd475e0bbde88d7e011
        licence: MIT
        note: normalized_rotation in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 294
          - 330
        sha256: cb07bd8936b1bbf5b876ffadc19bb18dacf36009c6c956d01c6706fbb87216bf
        licence: MIT
        note: normalize_translation_streams in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 335
          - 374
        sha256: 02bcda34b51cfde26fd95a8adc45a5977bdd01c8201a8fc442927680a4935174
        licence: MIT
        note: normalize_scale_streams in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/normalize.transform.h
        lines:
          - 384
          - 439
        sha256: f62910142b437259935621d97022cdf05987552580eb618ecfc233fe07026225
        licence: MIT
        note: normalize_segment_streams in normalize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/quantize.transform.h
        lines:
          - 302
          - 311
        sha256: d40cc6756a774bdecd9fa9a03fa15a3699a4d8e5a1bfb7fca3bc261604d85b73
        licence: MIT
        note: set_segment in quantize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/quantize.transform.h
        lines:
          - 1156
          - 1192
        sha256: 6c34721d3a462081b594d8f8c2c807731253e2b051c0043182e7b42f0e5148b4
        licence: MIT
        note: local_query in quantize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/quantize.transform.h
        lines:
          - 1194
          - 1221
        sha256: a7c2d5d02e1f95f43d066d0a7372e60ed061722428220f04f4f8b15d2e83f6d1
        licence: MIT
        note: max_error_sq in quantize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/quantize.transform.h
        lines:
          - 1681
          - 1706
        sha256: a5c2d5772a0a8030904584c9600725336bc5dbd6cecf8eb75946abf5873daa0e
        licence: MIT
        note: initialize_bone_bit_rates_v2 in quantize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/quantize.transform.h
        lines:
          - 3666
          - 3682
        sha256: a692a9334a858ec270a22fb87e9cf974b789ab0317cfbeb962f5ee3dce5d3cef
        licence: MIT
        note: quantize_all_streams in quantize.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/bit_rate_policies.transform.h
        lines:
          - 327
          - 354
        sha256: 154fab1d901473bdcea85130113215a4e399b880a33e438891bd696a5d1f2fe0
        licence: MIT
        note: local_to_object_space in bit_rate_policies.transform.h
      - kind: code
        repo: nfrechette/acl
        commit: a4ef5899d69e924b33029af4ff9abdb4e3115c7e
        path: includes/acl/compression/impl/bit_rate_policies.transform.h
        lines:
          - 358
          - 410
        sha256: 32052f6167670f5c7aa68d73d3a4c3c6ad6ea3aa72e51e2b513db449dfcc4881
        licence: MIT
        note: measure_chain in bit_rate_policies.transform.h
related:
  - animation.motion-matching
  - animation.inertialization
  - animation.linear-blend-skinning
  - voxels.palette-compression
  - engine.save-load-serialization
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The source animation clips. Compression writes a new compressed form and keeps the originals for re-baking."
  - "The runtime pose format the animation system consumes. Decompressed values must come out in the same units and bone order."
---

## Inputs and assumptions

A clip sampled at a fixed rate: for every bone a list of local rotations, translations and optional scales, plus the skeleton's parent links. A maximum acceptable error, expressed as the distance a chosen point on the bone (a virtual vertex some way out from the joint) may move in object space. Two segment settings: an ideal and a maximum number of samples per segment.

## Reference mechanism

ACL compresses in stages, and each stage is a separate pass over the data. First it removes tracks that never change: a track flagged constant keeps a single sample and a default track keeps none, so a segment copies only the animated tracks. Second, a clip longer than the maximum segment size is cut into segments. The split function works out how many segments of the ideal size would be needed, gives each the ideal count, and puts the remainder in a last short segment. If the preceding segments have enough slack (maximum minus ideal, summed over all but the last), the short segment is dissolved: its samples are dealt out one at a time to the earlier segments in turn and the segment count drops by one, so no tiny segment survives. Third comes range reduction. For each bone and each of rotation, translation and scale, the minimum and extent of the values are found for the whole clip and then again for each segment; every sample becomes (value minus min) divided by extent, clamped to at most one, and a zero extent yields zero. The range is stored once per segment, and the normalised value uses all of its bits to describe only the span the segment actually covers. Fourth is quantisation. When tracks use variable bit rates, each animated track starts at the highest rate (three full floats) and an optimiser lowers it. After each trial the lossy local transform is multiplied up the chain of parents, and the chain below the bone being tuned is taken from a cache of already-lossy poses, so the error is measured where it matters: at the end of the hierarchy, in object space, against the raw pose. The measure takes the largest squared error over the segment's samples and stops early once it passes the allowed limit. Bits that cannot be lowered without breaking the limit are kept and the tracks are then packed.

## Data contract

Settings: { idealSamples, maxSamples, maxError }. Per segment: sample count, and for each bone and component a { min, extent } pair plus constant flags. Per animated track: a bit rate and that many bits per component per sample. Error function: errorSq(lossyLocal, parentToRoot, chainBelow, rawObjectTransform) returns a squared distance; the caller keeps the maximum over samples and compares it with maxError squared.

## Implementation sequence

1. Mark constant and default tracks and store them as one value or none.
2. If the clip has more samples than the maximum segment size, compute segment lengths from the ideal size and fold a short final segment into its neighbours when slack allows.
3. Copy each segment's samples; constant tracks are copied whole.
4. For every animated track find min and extent per segment and rewrite the samples as (value - min) / extent, clamped, with zero for a zero extent.
5. Start each animated track at the highest bit rate.
6. For each bone in hierarchy order, lower its bit rate one step at a time, measure the largest object-space error over the segment's samples, and keep the last rate that stayed under the limit.
7. Quantise to the chosen bit counts and pack segment headers, ranges and sample bits.

## Pitfalls and failure modes

Measuring error on the local transform alone hides the effect of a small rotation at the hip on a hand at the end of the chain; the error must be taken in object space at a point far from the joint. Normalising by a clip-wide range wastes bits when a bone moves a lot in one place and barely elsewhere, which is why segments carry their own ranges. A zero extent divides by nothing, so it must be handled before the division. Optimising bones in the wrong order, children before parents, lets later parent choices push the chain over the limit. Very short segments spend more bytes on ranges and headers than they save.

## Performance notes

Compression is an offline cost: the search repeats a whole-segment error measure for each trial bit rate, which is why the early exit on the first sample over the limit matters. At runtime a segment lookup, a range multiply-add per component and a bit unpack is all it takes to rebuild a sample, which is cheap enough to do for every bone each frame. No timings or size ratios were measured for this card.

## Test vectors

Segment split with ideal 32 and maximum 40: 240 samples give seven segments [35, 35, 34, 34, 34, 34, 34]; 100 samples give three segments [34, 33, 33]; 64 samples stay as two segments [32, 32] because the slack of 8 cannot absorb a last segment of 32; 40 samples or fewer stay in one segment. Range reduction with min 2 and extent 4: value 3 becomes 0.25, value 6 becomes 1.0, and any value with extent 0 becomes 0.

## Alternatives

Keyframe reduction (dropping samples and interpolating) shrinks clips by removing time resolution, where bit-rate search keeps every frame and removes precision. Curve fitting with splines trades runtime evaluation cost for fewer stored points. A fixed bit count for all tracks is simple but wastes space on bones that barely move. Smallest-three rotation packing combines well with any of these.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: nfrechette/acl (MIT), read at the pinned commits above. This card is the registry's own description of that code.
