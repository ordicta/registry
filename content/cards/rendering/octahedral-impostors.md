---
id: rendering.octahedral-impostors
title: Octahedral impostors
summary: Replace a distant tree or rock with one flat card that shows pre-rendered pictures of it, taken from many directions laid out on an octahedron, blending the three nearest views so it never pops.
domain: rendering
tags:
  - impostors
  - billboards
  - octahedral-mapping
  - lod
  - texture-atlas
  - foliage
status: draft
diagram:
  file: octahedral-impostors.svg
  alt: Left, a hemisphere of camera positions around a tree, spaced evenly by folding an octahedron flat. Middle, the flattened grid becomes a texture atlas where each cell is the tree photographed from one direction. Right, at run time the direction to the camera is turned back into a point on the grid; it falls inside a triangle of three neighbouring cells, whose pictures are blended with weights that add up to one, and the depth picture shifts each sample slightly so the views line up.
demo:
  id: impostor
  animated: true
references:
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/materials/shaders/ImpostorShader.shader
    lines:
      - 36
      - 50
    sha256: 787ab39a595e3be87df9485c849f5e2420ec27b6890f52d03ce2480070f9c1b4
    licence: MIT
    note: Direction to grid for the full sphere. Divide the direction by the sum of its absolute parts to land on the octahedron; for the lower half, fold the four lower faces outwards; keep x and z.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/scripts/baking/utils/octahedral_utils.gd
    lines:
      - 4
      - 29
    sha256: 74e6beccb3f02fa69aea20eae19eb1634bbed8b456402a98deedb3264001cef4
    licence: MIT
    note: Grid to direction for baking, in hemisphere and full-sphere forms; the result is normalised to aim each capture camera.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/scripts/baking/scene_bakers/multi_bake_scene.gd
    lines:
      - 53
      - 74
    sha256: cfccbe565149b325bfc7c78b88fd493f6981939a3bd26c1fde7a436aea2e3a61
    licence: MIT
    note: Baking one frame. Turn the frame's grid coordinate into a direction, place a camera there looking at the object, and lay a copy of the object into that frame's cell of the atlas.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/materials/shaders/ImpostorShader.shader
    lines:
      - 246
      - 279
    sha256: 8ba068c3e9d5272b848ef02391be728e42f85564a5a4a87ef8d22a16ae53ade9
    licence: MIT
    note: Vertex shader. Find the camera direction in object space, map it to the frame grid, take the floor as the first frame and the fraction for blend weights, and pick the second and third frames from the diagonal test.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/materials/shaders/ImpostorShader.shader
    lines:
      - 157
      - 178
    sha256: 639a4f8a1b4afb45119895c9ce24603d70fd50accb812fa8e93dc7264a48e6b4
    licence: MIT
    note: Blend weights inside one grid cell for the current, side and diagonal frames, plus a mask that chooses which neighbour is used depending on the side of the diagonal.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/materials/shaders/ImpostorShader.shader
    lines:
      - 345
      - 358
    sha256: 75f465a2fc3a7a90bf22ef959a59237dd7f5d98d2a1df80952e767c1e1b72b63
    licence: MIT
    note: Depth-based offset. The texture coordinate inside a frame is shifted by the baked depth so neighbouring views line up, then clamped to the frame.
  - kind: code
    repo: wojtekpil/Godot-Octahedral-Impostors
    commit: 706e9a5550e77844815c8608879514e702d77e84
    path: addons/octahedral_impostors/materials/shaders/ImpostorShader.shader
    lines:
      - 310
      - 318
    sha256: aa8d808c6f1ba71272918a00fe48cceb5e0f53ca1ed00779d70976bc9d2a3abb
    licence: MIT
    note: Reads the three frames from the atlas and adds them with the three weights.
  - kind: doc
    title: Brucks, Octahedral Impostors (ShaderBits blog, 2018)
    url: https://shaderbits.com/blog/octahedral-impostors
  - kind: doc
    title: Godot Octahedral Impostors README
    url: https://github.com/wojtekpil/Godot-Octahedral-Impostors
implementations:
  - id: corporateshark-lightweightvk-ai
    variant: Hemi-octahedral tree impostors (Vulkan)
    repo: corporateshark/lightweightvk_ai
    commit: e077457f78351d70b6c51c20d8af9a565775c576
    tech: C++ / Vulkan / GLSL
    licence: MIT
    summary: A Vulkan grass and forest demo that renders each tree into a grid of views over the upper hemisphere and draws distant trees as camera-facing cards that pick and blend views.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 151
          - 153
        sha256: a84b11f301a666fc17ba463ec6c8d8af6cd12291049d141d735dbdff47b9577f
        licence: MIT
        note: kImpostorFrames in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 276
          - 289
        sha256: 32af6c4e3247229b7dc34778766c9bc8b5fabea7639298b0e3d387f64354098d
        licence: MIT
        note: coverageMask in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 4465
          - 4481
        sha256: 47ea8002c7774683d8c903eb40750a081a0d0f9944aa91ae97c5fa33f408b071
        licence: MIT
        note: hemiOctEncode in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 4575
          - 4620
        sha256: ff07c80be2c2fb18db2c94051139b267d6ce946a639344b0f76a2f8f17bac96e
        licence: MIT
        note: hemiOctDecode in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 4675
          - 4727
        sha256: bdda4e17d9e4c24b0ad168c086cff74e0fe5a7e0ee88585d6425fe20d5102206
        licence: MIT
        note: coverageMask in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 8001
          - 8024
        sha256: 5810a3612ff96138d6fa19e4107270e57c332944ad5987421281801672ddba22
        licence: MIT
        note: hemiOctDecode in 001_GrassField.cpp
      - kind: code
        repo: corporateshark/lightweightvk_ai
        commit: e077457f78351d70b6c51c20d8af9a565775c576
        path: samples/001_GrassField.cpp
        lines:
          - 8031
          - 8068
        sha256: c01050c73532a70f73ed1243370bb0d8b3cdccf548280bf321194b20fe51ee84
        licence: MIT
        note: cmdGenerateMipmap in 001_GrassField.cpp
  - id: samg-coder-procthreetree
    variant: three.js tree impostor atlas
    repo: SamG-Coder/ProcThreeTree
    commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
    tech: JavaScript (three.js)
    licence: MIT
    summary: ProcThreeTree renders a tree from a ring of directions into an atlas and swaps distant trees for billboards that choose the nearest captured direction.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: SamG-Coder/ProcThreeTree
        commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
        path: src/impostor.js
        lines:
          - 12
          - 38
        sha256: 465e8a1510425a903dd7e235f956f04d7a4afcd71ad275c2e423681b834418b7
        licence: MIT
        note: captureDirection in impostor.js
      - kind: code
        repo: SamG-Coder/ProcThreeTree
        commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
        path: src/impostor.js
        lines:
          - 39
          - 64
        sha256: fbe406ab3ce9d9890c3c470e7ad0b2e939337830937441295a9c776e2aaa8642
        licence: MIT
        note: atlasInfo in impostor.js
      - kind: code
        repo: SamG-Coder/ProcThreeTree
        commit: b50623b6e55085abba9e2a9d97c7e3e65eb26c4c
        path: src/impostor.js
        lines:
          - 138
          - 184
        sha256: 14c0acf7fcca96031aaddc3aab002889642971ea99b44e0cfe8db43c2aefce5c
        licence: MIT
        note: cursor in impostor.js
related:
  - rendering.octahedral-normal-encoding
  - vegetation.procedural-tree
  - geometry.mesh-simplification
  - rendering.parallax-occlusion-mapping
  - rendering.gpu-driven-indirect-draws
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
leave_alone:
  - "The source mesh and its full-detail LOD, used up close and for re-baking."
  - "LOD selection thresholds for nearer levels. Impostors only replace the farthest one."
---

## Inputs and assumptions

A detailed mesh (tree, rock, building) that is often seen far away. A one-off baking step that renders it many times into a texture atlas: colour with alpha, plus normal and depth (and optionally roughness and metal). At run time, a single quad per object and a shader that picks views from the atlas. The object is assumed to be seen from a distance; up close the trick shows.

## Reference mechanism

Brucks explains the idea from the old approach. Traditional billboards use a few crossed cards and show seams. Impostors instead capture the object from many directions and store each view in a texture. Older layouts spaced cameras in rings by angle, which wasted resolution near the poles. His version places the capture directions on an octahedron folded flat into a square grid (the same trick used to pack normals into two numbers), so the views are spread fairly evenly. A hemisphere layout gives more resolution near the horizon, where trees are usually seen from; a full-sphere layout is for objects seen from below. At run time, the direction from the object to the camera is turned into a point on that grid. The point falls in one grid cell, and one diagonal of that cell splits it into two triangles. The three corner frames of the triangle the point is in are blended with weights that add up to one, so the image changes smoothly instead of popping. Each frame is also drawn as if from its own captured direction (virtual frame projection) so the three line up, and a single depth-based offset, like bump offset, reduces the remaining mismatch. He notes the result is slightly blurry, which is acceptable at typical impostor distances.

The Godot add-on follows the same plan. The baker turns each grid coordinate into a direction (hemisphere or full sphere), places a camera there looking at the object, and renders all frames into one atlas. The shader's vertex stage moves the camera into object space, maps its direction to the grid, scales by frames minus one, takes the floor as the first frame and the fraction for weights. The second frame is the right or lower neighbour depending on which side of the diagonal the fraction is, and the third is the diagonal neighbour. The fragment stage shifts each frame's texture coordinate by its baked depth, samples colour, normal and roughness for all three frames, adds them by weight, and cuts out pixels with alpha (or dithers them).

## Data contract

In (bake): mesh, frames per side (the add-on recommends 16 in its README), atlas resolution, hemisphere or full sphere. Out (bake): atlas textures and a material. In (run time): object transform, camera position, atlas, frames per side, depth scale, alpha cut-off. Out: one quad per object whose pixels look like the mesh from the current direction.

## Implementation sequence

1. Fit the object's bounds and pick frames per side and an atlas size.
2. For each grid cell, convert its coordinate to a direction with the octahedral fold, place an orthographic camera there and render colour, normal and depth into that cell.
3. Pad (dilate) each frame's colours outwards so filtering at the edges does not pull in background.
4. At run time, build the camera direction in object space, map it to grid space and find the three frames and weights.
5. Shift each frame's sample by its depth, sample, and blend by weight.
6. Light the result with the blended normals; cut out with alpha.
7. Switch from the real mesh to the impostor at a distance where the blur is not visible.

## Pitfalls and failure modes

Close up, the flat card and the slight blur show. The add-on's shader comment says it works well with orthographic projection and only reasonably at closer perspective distances. Brucks notes edge artefacts near the top view, occasional clipping at frame edges up close, and that the single depth offset gets noisy on sparse, busy trees. Too few frames per side make the views differ too much to blend cleanly. The bake must not include lighting that should change at run time; bake normals and light at run time instead. Texture memory is the main cost.

## Performance notes

One quad and a few texture reads per pixel replace thousands of triangles. Brucks reports Fortnite Battle Royale numbers: impostors saved about 270,000 always-loaded vertices but cost about 600 draw calls when viewing the whole island; one area dropped from about 13,000 triangles to half that, and standing in one forest saved around 500,000 rendered triangles. Each Fortnite impostor used a 2048 colour atlas and a 1024 normal and depth atlas, about 6.8 MB per tree type, limited to 1024 textures on mobile. The main pine tree used a 12 by 12 layout and small farm trees 8 by 8. No measurements were taken for this card.

## Test vectors

Full-sphere mapping, 16 frames per side (the shader's default): camera straight above, direction (0, 1, 0), maps to grid point (0, 0), which becomes (0.5, 0.5) after shifting to the 0 to 1 range; times 15 (frames minus one) that is grid position (7.5, 7.5), the centre of the atlas. Camera due east, direction (1, 0, 0), maps to (1, 0), then (1, 0.5), times 15 gives (15, 7.5): first frame (15, 7) with fraction (0, 0.5). The weights are 0.5 for the current frame, 0.5 for the side frame (15, 8) and 0 for the diagonal, so the image is halfway between two side views.

## Alternatives

Classic crossed billboards (cheap, visible seams). Simplified mesh LODs (real geometry, more vertices). Hierarchical LOD that merges whole areas. Light-field impostors with per-pixel parallax, which Brucks mentions as a higher-quality, more expensive version.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com), for the extra implementations listed on this card: Hemi-octahedral tree impostors (Vulkan) (corporateshark/lightweightvk_ai) and three.js tree impostor atlas (SamG-Coder/ProcThreeTree). The source is the upstream code, read at the pinned commits in those entries. This card is the registry's own description of that code.
