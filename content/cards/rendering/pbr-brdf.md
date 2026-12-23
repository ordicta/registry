---
id: rendering.pbr-brdf
title: Physically based BRDF (GGX)
summary: "Shade surfaces with a microfacet model: GGX distribution, height-correlated Smith visibility and Schlick Fresnel."
domain: rendering
tags:
  - pbr
  - brdf
  - materials
status: draft
diagram:
  file: pbr-brdf.svg
  alt: "A rough microfacet surface with the normal n, light direction l, view direction v and the half vector h between them. Specular is D times V times F: GGX distribution D, height-correlated Smith visibility V, Schlick Fresnel F; diffuse is Lambert scaled by one minus metallic."
references:
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: shaders/src/surface_brdf.fs
    lines:
      - 54
      - 74
    sha256: 923ebf6ff28bfa70946cdb524af1f1bed6ce10615b9c39bbcb3cd513787c7ede
    licence: Apache-2.0
    note: GGX normal distribution with a half-precision safe form.
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: shaders/src/surface_brdf.fs
    lines:
      - 102
      - 114
    sha256: 9bbda93fef24b71000408d4e3b9bb71e28fbcf3304749aa6b5dfce7cacb6f4ad
    licence: Apache-2.0
    note: Height-correlated visibility term.
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: shaders/src/surface_brdf.fs
    lines:
      - 145
      - 150
    sha256: 637aee8ce91b1a75b36bee45de882a360d81f18c9b4c2d37ce33a2f47d80084b
    licence: Apache-2.0
    note: Schlick Fresnel.
  - kind: doc
    title: Physically Based Rendering in Filament (Romain Guy and Mathias Agopian)
    url: https://google.github.io/filament/Filament.html
related:
  - rendering.clustered-light-culling
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-13
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-13
leave_alone:
  - "Light intensity, distance falloff and shadowing. The function shades with the light it is given."
  - "The artist's perceptual roughness value. Square it inside the shading code and leave the stored material alone."
---

## Inputs and assumptions

Base colour, metallic, perceptual roughness (squared to alpha), normal, view and light directions.

## Reference mechanism

Specular = D(h) * V(v,l) * F(v,h). D is GGX: a^2 / (pi * ((n.h)^2 (a^2-1) + 1)^2). V is the height-correlated Smith term, which already includes the 1/(4 n.l n.v) factor. F is Schlick: f0 + (f90 - f0)(1 - v.h)^5. Diffuse is Lambert (or Burley) scaled by (1 - metallic).

## Data contract

All vectors normalised. f0 = 0.04 for dielectrics, base colour for metals. Output radiance times n.l times light intensity.

## Implementation sequence

1. Remap roughness and clamp to avoid zero.
2. Compute D, V, F.
3. Add diffuse.
4. Add image-based lighting with a prefiltered environment and DFG LUT.

## Pitfalls and failure modes

Roughness near zero produces fireflies. Energy is lost at high roughness without multiple-scattering compensation.

## Performance notes

A few dozen ALU instructions per light.

## Test vectors

n.h = 1 and alpha = 0.25 (perceptual roughness 0.5): D = 1 / (pi * alpha^2) = 5.093.

## Alternatives

Blinn-Phong for stylised or low-end.
