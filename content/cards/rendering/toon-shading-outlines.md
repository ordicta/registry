---
id: rendering.toon-shading-outlines
title: Toon shading with ramp lighting and hull outlines
summary: Light characters with a hard-edged ramp instead of smooth falloff, add an outline by drawing the mesh again pushed out along its normals with front faces culled, and keep outline width stable with camera distance and field of view.
domain: rendering
tags:
  - toon
  - cel-shading
  - outline
  - stylized
  - urp
  - discovered-via-blueprintbin
status: draft
diagram:
  file: toon-shading-outlines.svg
  alt: 'Outline of Toon shading with ramp lighting and hull outlines. Left: the 6 steps of the implementation sequence in order, from "Sample the base colour and compute N dot L per light" to "Bake averaged normals into a spare vertex channel for hard-edged meshes so outlines do not split at seams". Right: the implementation it describes: NiloCat toon lit example (ColinLeung-NiloCat/UnityURPToonLitShaderExample). Bottom: the main cost note.'
references:
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_LightingEquation.hlsl
    lines:
      - 10
      - 58
    sha256: 10455ad9b7601475df19d04c44b6417b590c4f8d9ab72357cf5e6b7bb71a57ed
    licence: MIT
    note: ShadeSingleLight in SimpleURPToonLitOutlineExample_LightingEquation.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_LightingEquation.hlsl
    lines:
      - 61
      - 74
    sha256: a3c60b0fd5df1137f16e3aeb7150694dd62381938aa4066901afb22fef61d83d
    licence: MIT
    note: CompositeAllLightResults in SimpleURPToonLitOutlineExample_LightingEquation.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: NiloOutlineUtil.hlsl
    lines:
      - 9
      - 51
    sha256: d849208a018494514e40e248f6690c29d5401ab6592b1f3eb179c6006abc6171
    licence: MIT
    note: GetOutlineCameraFovAndDistanceFixMultiplier in NiloOutlineUtil.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: NiloZOffset.hlsl
    lines:
      - 14
      - 35
    sha256: 39c778e3ea9b8c91493d323bb8982c2dca19376667006ede6b5e853c0564a6c6
    licence: MIT
    note: NiloGetNewClipPosWithZOffset in NiloZOffset.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_Shared.hlsl
    lines:
      - 151
      - 202
    sha256: 86205980b85b086c4977b37afcde01c0d96614c9dfdb5ee5bfafaf434ffb6e99
    licence: MIT
    note: TransformPositionWSToOutlinePositionWS in SimpleURPToonLitOutlineExample_Shared.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_Shared.hlsl
    lines:
      - 204
      - 218
    sha256: ae30a2c77350b62e76f3189dfe33d153d6b7a4f303120b2b9e99205c3b96fe92
    licence: MIT
    note: outlineZOffsetMask in SimpleURPToonLitOutlineExample_Shared.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_Shared.hlsl
    lines:
      - 242
      - 301
    sha256: 0624fa19fe3ef35748af88025388ce4618b652fdc56b1785270576156b726e1f
    licence: MIT
    note: InitializeSurfaceData in SimpleURPToonLitOutlineExample_Shared.hlsl
  - kind: code
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    path: SimpleURPToonLitOutlineExample_Shared.hlsl
    lines:
      - 339
      - 383
    sha256: ae1319735bb34480a28e60befa7b4008db719ec124184011447147ce955bcca5
    licence: MIT
    note: shadowTestPosWS in SimpleURPToonLitOutlineExample_Shared.hlsl
implementations:
  - id: colinleung-nilocat-unityurptoonlitshaderexample
    variant: NiloCat toon lit example
    repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
    commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
    tech: HLSL / ShaderLab
    licence: MIT
    summary: Colin Leung's URP example shader shades each light with a smoothstep around the half-lit point for a cel edge, composites the results, and draws an outline pass that pushes vertices along normals by a width scaled for camera distance and field of view, with a clip-space depth offset.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_LightingEquation.hlsl
        lines:
          - 10
          - 58
        sha256: 10455ad9b7601475df19d04c44b6417b590c4f8d9ab72357cf5e6b7bb71a57ed
        licence: MIT
        note: ShadeSingleLight in SimpleURPToonLitOutlineExample_LightingEquation.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_LightingEquation.hlsl
        lines:
          - 61
          - 74
        sha256: a3c60b0fd5df1137f16e3aeb7150694dd62381938aa4066901afb22fef61d83d
        licence: MIT
        note: CompositeAllLightResults in SimpleURPToonLitOutlineExample_LightingEquation.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: NiloOutlineUtil.hlsl
        lines:
          - 9
          - 51
        sha256: d849208a018494514e40e248f6690c29d5401ab6592b1f3eb179c6006abc6171
        licence: MIT
        note: GetOutlineCameraFovAndDistanceFixMultiplier in NiloOutlineUtil.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: NiloZOffset.hlsl
        lines:
          - 14
          - 35
        sha256: 39c778e3ea9b8c91493d323bb8982c2dca19376667006ede6b5e853c0564a6c6
        licence: MIT
        note: NiloGetNewClipPosWithZOffset in NiloZOffset.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_Shared.hlsl
        lines:
          - 151
          - 202
        sha256: 86205980b85b086c4977b37afcde01c0d96614c9dfdb5ee5bfafaf434ffb6e99
        licence: MIT
        note: TransformPositionWSToOutlinePositionWS in SimpleURPToonLitOutlineExample_Shared.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_Shared.hlsl
        lines:
          - 204
          - 218
        sha256: ae30a2c77350b62e76f3189dfe33d153d6b7a4f303120b2b9e99205c3b96fe92
        licence: MIT
        note: outlineZOffsetMask in SimpleURPToonLitOutlineExample_Shared.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_Shared.hlsl
        lines:
          - 242
          - 301
        sha256: 0624fa19fe3ef35748af88025388ce4618b652fdc56b1785270576156b726e1f
        licence: MIT
        note: InitializeSurfaceData in SimpleURPToonLitOutlineExample_Shared.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_Shared.hlsl
        lines:
          - 339
          - 383
        sha256: ae1319735bb34480a28e60befa7b4008db719ec124184011447147ce955bcca5
        licence: MIT
        note: shadowTestPosWS in SimpleURPToonLitOutlineExample_Shared.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample_Shared.hlsl
        lines:
          - 385
          - 429
        sha256: acae11b646fddcda19f74c48e2a951a1b586cc0a18d467c98a0e0c28769408e2
        licence: MIT
        note: ShadeFinalColor in SimpleURPToonLitOutlineExample_Shared.hlsl
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 179
          - 233
        sha256: bec3bd1e01955f8d0ebbd25dd46d250e6165daf9124ebcb3db73bdb1fcb91471
        licence: MIT
        note: _OutlineWidth in SimpleURPToonLitOutlineExample.shader
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 279
          - 306
        sha256: c4f0f081ba2e128753ab55059b01a75e5c921057f61831d088cba03f0464d9e2
        licence: MIT
        note: ForwardLit in SimpleURPToonLitOutlineExample.shader
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 392
          - 406
        sha256: 13e1441446d1134a8a043c37c892fb60b076287b48f62843e46f309661796090
        licence: MIT
        note: ShadeFinalColor in SimpleURPToonLitOutlineExample.shader
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 447
          - 505
        sha256: b4c7db8f6c111226525b7976c76bef922c8eafc94fdbf18e7e50ee166ef5f279
        licence: MIT
        note: ToonShaderApplyShadowBiasFix in SimpleURPToonLitOutlineExample.shader
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 520
          - 564
        sha256: 9838fd215181ba24d268d502dd77fc537d57a76e412767bab7384862fd302156
        licence: MIT
        note: ToonShaderIsOutline in SimpleURPToonLitOutlineExample.shader
      - kind: code
        repo: ColinLeung-NiloCat/UnityURPToonLitShaderExample
        commit: fbe276e0df1d1f9379e13581c20b6a080a1a6977
        path: SimpleURPToonLitOutlineExample.shader
        lines:
          - 574
          - 624
        sha256: ee6656a2037835bfaf9c7a85ce09e782dd35fb1a0e5450730436616626b1896e
        licence: MIT
        note: DepthNormalsFragment in SimpleURPToonLitOutlineExample.shader
related:
  - rendering.pbr-brdf
  - rendering.fxaa
  - rendering.sdf-text
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Character meshes with smooth vertex normals (ideally a separate set of averaged normals for outlines). A base colour texture, an optional shadow tint. Main and additional lights with shadow maps. Outline width and colour.

## Reference mechanism

The lit pass computes N dot L for each light as usual but remaps it to the 0 to 1 range and passes it through a narrow smoothstep centred on a chosen mid point, so the surface flips from lit to shadowed over a small, controllable band instead of fading gradually. Shadow attenuation and distance attenuation are folded in, and the shadowed side takes a tinted version of the base colour rather than going dark, which is what gives the flat anime look. The main light and additional lights are shaded separately and composited, with additional lights often clamped or added more softly so they do not blow out the cel bands. The outline is a second pass over the same mesh: in the vertex shader each vertex moves outward along its normal by the outline width, front faces are culled so only the enlarged back faces show, and they are drawn in the outline colour. The width is multiplied by a factor based on camera distance and field of view so lines look the same thickness on screen whether the character is near or far and whether the camera zooms. A small offset is applied to the clip-space depth (toward the far plane) so the outline does not poke through the face in places like the nose or eyelids.

## Data contract

Material properties: base map, shadow tint, cel mid point, cel softness, outline width, outline colour, outline z offset. Lit pass: forward lighting with toon ramp per light. Outline pass: vertex extrusion along normals in view or world space, cull front, depth offset in clip space.

## Implementation sequence

1. Sample the base colour and compute N dot L per light.
2. Remap with a smoothstep around the mid point and multiply by shadow attenuation for a hard but anti-aliased edge.
3. Blend between the shadow tint and the lit colour; add additional lights softly.
4. In a second pass, extrude vertices along normals by the outline width scaled by camera distance and field of view.
5. Cull front faces in the outline pass and apply a small clip-space depth offset away from the camera.
6. Bake averaged normals into a spare vertex channel for hard-edged meshes so outlines do not split at seams.

## Pitfalls and failure modes

Hard edges in the mesh split the extruded hull into separate pieces with gaps; use averaged normals for the outline. A cel band with zero width aliases badly; keep a little softness. Outlines extruded in object space grow with object scale; extrude in view or world space with distance compensation. Without the depth offset, outlines bleed through thin features.

## Performance notes

The outline pass doubles vertex work for outlined meshes but its pixel cost is small. A post-process edge detector is an alternative when many objects need outlines. No numbers were measured for this card.

## Test vectors

With the mid point at 0.5 and softness 0.05 applied to the half-Lambert term (0.5 + 0.5 N dot L), N dot L of -0.2 is fully shadowed and 0.2 is fully lit. A character twice as far from the camera gets its world-space outline width doubled so the on-screen width stays the same. Cull mode front in the outline pass shows only the expanded back faces.

## Alternatives

Screen-space edge detection on depth and normals outlines everything in one pass but misses interior lines. Ramp textures give artists full control over the light-to-shadow gradient. Inverted hull outlines can be replaced by geometry-shader silhouettes on platforms that support them.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ColinLeung-NiloCat/UnityURPToonLitShaderExample (MIT), read at the pinned commits above. This card is the registry's own description of that code.
