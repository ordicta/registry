---
id: atmosphere.sky-atmosphere-luts
title: Scalable sky and atmosphere LUTs
summary: Recompute small sky lookup tables every frame, including an approximate multiple-scattering table, so time of day and planet parameters can change freely.
domain: atmosphere
tags:
  - sky
  - aerial-perspective
  - multiple-scattering
status: draft
diagram:
  file: sky-atmosphere-luts.svg
  alt: "The per-frame pipeline: transmittance lookup table, then a small multiple-scattering table, then a sky-view table around the camera, then a froxel volume for aerial perspective, then compositing sky and geometry."
references:
  - kind: code
    repo: sebh/UnrealEngineSkyAtmosphere
    commit: 183ead5bdacc701b3b626347a680a2f3cd3d4fbd
    path: Resources/RenderSkyRayMarching.hlsl
    lines:
      - 24
      - 64
    sha256: fae7128a092cbc14225c5bd2e62b3d7da1c474fd72c636d6ec5b4c46978755e6
    licence: MIT
    note: Reference ray march that accumulates luminance and the multiple-scattering term.
  - kind: doc
    title: A Scalable and Production Ready Sky and Atmosphere Rendering Technique (Sebastien Hillaire, EGSR 2020)
    url: https://sebh.github.io/publications/egsr2020.pdf
implementations:
  - id: bevyengine-bevy
    variant: Bevy atmosphere LUTs
    repo: bevyengine/bevy
    commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
    tech: WESL
    licence: Apache-2.0
    summary: Bevy precomputes transmittance and multiple-scattering tables, renders a sky-view table and an aerial-perspective froxel volume each frame, and composites the sky from them, in the style of Hillaire's 2020 paper.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/transmittance_lut.wesl
        lines:
          - 12
          - 51
        sha256: 6d6021dd3edcf0124ddaf390a5376c228cac5bf5b49b26bdc9e1d703aa5d8445
        licence: Apache-2.0
        note: ray_optical_depth in transmittance_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/multiscattering_lut.wesl
        lines:
          - 16
          - 53
        sha256: ae6a28d3124c96cb8bd155d416e60141d4447ec49e1d424b2869a76135e1ad5e
        licence: Apache-2.0
        note: s2_sequence in multiscattering_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/multiscattering_lut.wesl
        lines:
          - 55
          - 77
        sha256: bcaeeb4bfc42fb4b37c522a0995875bd9fa8b062940a475de64e9a01264f285a
        licence: Apache-2.0
        note: psi_ms in multiscattering_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/multiscattering_lut.wesl
        lines:
          - 84
          - 137
        sha256: e4073cadd5277d171a18c767a4751859a4f02a675b0e048f4ef8d3eb5341ced6
        licence: Apache-2.0
        note: sample_multiscattering_dir in multiscattering_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/sky_view_lut.wesl
        lines:
          - 18
          - 40
        sha256: 9d66921130c6a73c7fe24903296fd9bd78bf40a995c4377106727e1ad01034a8
        licence: Apache-2.0
        note: raymarch_atmosphere in sky_view_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/aerial_view_lut.wesl
        lines:
          - 12
          - 63
        sha256: 73a4f8b47802ebf6731eeb80bd99b8dfb810f9df65d448de0a3effadeef50636
        licence: Apache-2.0
        note: log_inscattering in aerial_view_lut.wesl
      - kind: code
        repo: bevyengine/bevy
        commit: 68a10d402d5b0c3a16ca110e34e5dcd54a14f484
        path: crates/bevy_pbr/src/atmosphere/render_sky.wesl
        lines:
          - 32
          - 81
        sha256: 39516618c2cd52bc0a485fe7cf9e1e4cf5d3a30d8eb8d4ef17784fd3361cf33a
        licence: Apache-2.0
        note: mean_transmittance in render_sky.wesl
related:
  - atmosphere.precomputed-scattering
  - atmosphere.volumetric-clouds
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: engine-research-2026-12-13
updated: 2026-12-14
leave_alone:
  - "Scene geometry and materials. The sky only adds lookup tables and an aerial perspective term."
  - "The exposure and tone-mapping settings, which should stay put while the sky's brightness is checked."
---

## Inputs and assumptions

The same physical atmosphere parameters as Bruneton. Camera altitude and sun direction per frame.

## Reference mechanism

A 2D transmittance LUT, a small 2D multiple-scattering LUT (assuming isotropic higher orders), a sky-view LUT in latitude and longitude around the camera, and a froxel volume for aerial perspective. Each is a short ray march using the tables before it.

## Data contract

Transmittance LUT (r, mu). Multi-scatter LUT (r, mu_s). Sky-view LUT around the camera. Aerial perspective 3D texture aligned with the view frustum.

## Implementation sequence

1. Transmittance LUT.
2. Multi-scattering LUT.
3. Sky-view LUT each frame.
4. Aerial perspective froxels each frame.
5. Composite sky and apply aerial perspective to geometry.

## Pitfalls and failure modes

Sky-view resolution near the horizon matters most. Going to space needs the ray-marched fallback described in the paper.

## Performance notes

The paper (section 7, table 2) reports per-pass costs on the author's hardware.

## Test vectors

None yet.

## Alternatives

Precomputed 4D tables when parameters never change.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementation listed on this card: Bevy atmosphere LUTs (bevyengine/bevy). The source is the upstream code, read at the pinned commits in that entry. This card is the registry's own description of that code.
