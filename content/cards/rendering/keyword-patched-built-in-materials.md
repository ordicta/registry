---
id: rendering.keyword-patched-built-in-materials
title: "Extending built-in materials by patching shader keywords"
summary: "Add custom shading to a built-in material without rewriting it: hook its shader compile callback and replace named chunks or keywords in the generated shaders with custom code."
domain: rendering
tags:
  - shaders
  - materials
  - patching
  - threejs
  - custom-shader
  - discovered-via-jgrebski-index
status: draft
diagram:
  file: keyword-patched-built-in-materials.svg
  alt: "Outline of Extending built-in materials by patching shader keywords. Left: the 5 steps of the implementation sequence in order, from \"Choose a base material\" to \"Check availability and replace matching chunks\". Right: the implementation it describes: custom-shader-material (FarazzShaikh/THREE-CustomShaderMaterial). Bottom: the main cost note."
references:
  - kind: code
    repo: FarazzShaikh/THREE-CustomShaderMaterial
    commit: cf86e956715bd6cd97e7ae61ffdf459e4a4c822e
    path: "package/src/index.ts"
    lines: [289, 300]
    sha256: a25586f9b8dcd435e5dfcd231e215e275bae0f89bcf85f54ea813fcc8dbe8fb5
    licence: MIT
    note: "Applying a patch map: for each keyword, checking whether it appears in the vertex or fragment shader before replacing text."
implementations:
  - id: custom-shader-material
    variant: "custom-shader-material"
    repo: FarazzShaikh/THREE-CustomShaderMaterial
    commit: cf86e956715bd6cd97e7ae61ffdf459e4a4c822e
    tech: "TypeScript, Three.js, GLSL"
    licence: MIT
    summary: "A material wrapper that extends built-in Three.js materials by replacing shader keywords through the compile callback."
    discovered_via:
      name: "@jgrebski's open-source game dev index"
      url: https://directedgames.com/build/
    references:
      - kind: code
        repo: FarazzShaikh/THREE-CustomShaderMaterial
        commit: cf86e956715bd6cd97e7ae61ffdf459e4a4c822e
        path: "package/src/index.ts"
        lines: [289, 300]
        sha256: a25586f9b8dcd435e5dfcd231e215e275bae0f89bcf85f54ea813fcc8dbe8fb5
        licence: MIT
        note: "Applying a patch map: for each keyword, checking whether it appears in the vertex or fragment shader before replacing text."
related:
  - rendering.node-graph-material-compiler
  - rendering.normal-mapped-sprite-lighting
discovered_via:
  name: "@jgrebski's open-source game dev index"
  url: https://directedgames.com/build/
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: jgrebski-index-2026-12-15
updated: 2026-12-15
---

## Inputs and assumptions

The host application's scene, data or state, and its update or render loop.

## Reference mechanism

A built-in material such as a standard lit material generates its shader from chunks. Rewriting the whole shader loses lighting, shadows and other features.

The wrapper extends the chosen base material and overrides its compile callback, first calling any callback the base already had. It adds defines that mark the material type and whether the shader is the vertex or fragment stage.

Patches are given as maps from a keyword, such as a variable the user wants to replace like the vertex position, normal, colour or roughness, to the chunk text that should replace it. For each keyword the wrapper checks whether it appears in the vertex or fragment shader, and whether that keyword is available for the material type, reporting an error otherwise. It then replaces the matching chunk text, and can add uniforms and varyings declared by the user.

## Data contract

Inputs: the data named above. Settings: the tunable values named above. State: cached results and flags. Output: the result the application draws, sends or plays.

## Implementation sequence

1. Choose a base material.
2. Wrap it and hook the compile callback.
3. Declare custom uniforms and varyings.
4. Map keywords to replacement code.
5. Check availability and replace matching chunks.

## Pitfalls and failure modes

Engine updates can rename chunks and break patches. Replacing the wrong occurrence changes unrelated code. Keywords unavailable for a material type fail to compile.

## Performance notes

Patching happens when the shader is compiled, not per frame.

## Test vectors

Replacing the position keyword bends a mesh while lighting still works. A keyword not available for the material reports an error.

## Alternatives

Writing a full custom shader. Node-based material graphs.

## Credits

Tool discovered via @jgrebski's open-source game dev index (https://directedgames.com/build/). The source is the upstream code: FarazzShaikh/THREE-CustomShaderMaterial (MIT), read at the pinned commit above. This card is the registry's own description of that code.
