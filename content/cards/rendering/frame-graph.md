---
id: rendering.frame-graph
title: "Frame graph: declared passes, culling and transient resources"
summary: Declare each render pass with the textures it reads and writes, let the graph drop passes nobody needs, work out when every resource is first and last used, and allocate transient targets only for that span.
domain: rendering
tags:
  - frame-graph
  - render-graph
  - transient-resources
  - barriers
  - passes
  - discovered-via-blueprintbin
status: draft
diagram:
  file: frame-graph.svg
  alt: 'Outline of Frame graph: declared passes, culling and transient resources. Left: the 6 steps of the implementation sequence in order, from "Each frame, reset the graph and add passes" to "Execute passes in order". Right: the 2 implementations the card compares: Filament FrameGraph (google/filament), Magpie effect passes (Blinue/Magpie). Bottom: the main cost note.'
references:
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/DependencyGraph.cpp
    lines:
      - 35
      - 93
    sha256: 98e57ba500717fec52afa4ce739057c57e934158266c3ffaf31903cb5faa3bd5
    licence: Apache-2.0
    note: getIncomingEdges in DependencyGraph.cpp
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/DependencyGraph.cpp
    lines:
      - 104
      - 142
    sha256: f6e80e30a41d90c12957782e03d0fdfd1347657f7c5d27e02169dbd56c2de850
    licence: Apache-2.0
    note: cull in DependencyGraph.cpp
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/FrameGraph.cpp
    lines:
      - 196
      - 244
    sha256: b9a5ab4cec136433384a5653cf443c7f057116e9406881c16ef1a8b7d5d727f4
    licence: Apache-2.0
    note: resolveResourceUsage in FrameGraph.cpp
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/FrameGraph.cpp
    lines:
      - 327
      - 369
    sha256: 390557c30845e57472b01c540bfe8fe3f6a12ac17109ddd719c96ccc37d32173
    licence: Apache-2.0
    note: createNewVersion in FrameGraph.cpp
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/FrameGraph.cpp
    lines:
      - 372
      - 394
    sha256: bd8d56f75cf899d9e2b201a0713703762e273be77e9a2e0c1254b56a15aace0a
    licence: Apache-2.0
    note: readInternal in FrameGraph.cpp
  - kind: code
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    path: filament/src/fg/FrameGraph.cpp
    lines:
      - 430
      - 477
    sha256: 128beb336bc7e881c52ccd6d37cebc7ea7d0ea30879978506c69e3a7d31a98ad
    licence: Apache-2.0
    note: writeInternal in FrameGraph.cpp
implementations:
  - id: google-filament
    variant: Filament FrameGraph
    repo: google/filament
    commit: e0f90eb519105fa148c750c0f771fce2404043ed
    tech: C++
    licence: Apache-2.0
    summary: Filament's frame graph builds a dependency graph of pass and resource nodes, culls nodes whose reference count falls to zero unless they have side effects, versions resources on every write, and computes per-resource first and last users so targets are created late and released early.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/DependencyGraph.cpp
        lines:
          - 35
          - 93
        sha256: 98e57ba500717fec52afa4ce739057c57e934158266c3ffaf31903cb5faa3bd5
        licence: Apache-2.0
        note: getIncomingEdges in DependencyGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/DependencyGraph.cpp
        lines:
          - 104
          - 142
        sha256: f6e80e30a41d90c12957782e03d0fdfd1347657f7c5d27e02169dbd56c2de850
        licence: Apache-2.0
        note: cull in DependencyGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/DependencyGraph.cpp
        lines:
          - 250
          - 290
        sha256: ceec1e5e12b6fa09643058dc1d66f720ebdd4efd8d19a218ea79e293d613ec87
        licence: Apache-2.0
        note: isAcyclic in DependencyGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/DependencyGraph.cpp
        lines:
          - 295
          - 306
        sha256: 55c3c60d6177011aafa5a100065172e8faf64143367c773d64be0a4052c08964
        licence: Apache-2.0
        note: makeTarget in DependencyGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 54
          - 60
        sha256: 3755b27fe102ba77e40e598fcd8f15ba41dc612798f7bb7e108e2e07e853566c
        licence: Apache-2.0
        note: sideEffect in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 89
          - 142
        sha256: a23e413c908c05695b5bb300e803a6826db4a40a50059b922115806ba86c4b11
        licence: Apache-2.0
        note: reset in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 156
          - 194
        sha256: 312f51d81238604b3a667371126471641bd0e1f3b571b644e173e700e97e61ec
        licence: Apache-2.0
        note: registerResource in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 196
          - 244
        sha256: b9a5ab4cec136433384a5653cf443c7f057116e9406881c16ef1a8b7d5d727f4
        licence: Apache-2.0
        note: resolveResourceUsage in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 273
          - 316
        sha256: a48a0a18bfa98165f6a95f82a3a2266a489267cd73236d6dc835a5eff26519d8
        licence: Apache-2.0
        note: addPresentPass in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 327
          - 369
        sha256: 390557c30845e57472b01c540bfe8fe3f6a12ac17109ddd719c96ccc37d32173
        licence: Apache-2.0
        note: createNewVersion in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 372
          - 394
        sha256: bd8d56f75cf899d9e2b201a0713703762e273be77e9a2e0c1254b56a15aace0a
        licence: Apache-2.0
        note: readInternal in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 430
          - 477
        sha256: 128beb336bc7e881c52ccd6d37cebc7ea7d0ea30879978506c69e3a7d31a98ad
        licence: Apache-2.0
        note: writeInternal in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraph.cpp
        lines:
          - 518
          - 548
        sha256: 451b277a2c81ac74d4cad0220232bb21e5614cf8e00689b89384dc8488f654db
        licence: Apache-2.0
        note: isValid in FrameGraph.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/PassNode.cpp
        lines:
          - 54
          - 91
        sha256: 361e8333d9393b545a38d575c26a5d9940ee3fe39d4088476602d4b5affb91de
        licence: Apache-2.0
        note: neededByPass in PassNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/PassNode.cpp
        lines:
          - 125
          - 176
        sha256: c6417fe84685e5b575e80c429313917dd316e0af79b50c1bfe4f27386f099832
        licence: Apache-2.0
        note: discardEnd in PassNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/PassNode.cpp
        lines:
          - 195
          - 254
        sha256: 15161152e438f4d959c68e8f74da197c695d505a9f36a3437bb8008c29d3374c
        licence: Apache-2.0
        note: discardStart in PassNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/PassNode.cpp
        lines:
          - 256
          - 298
        sha256: b876786653ee14b4ecc1dc2a370e6fb0a9916501daea76fec4d45cbbb35ece02
        licence: Apache-2.0
        note: createRenderTarget in PassNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/PassNode.cpp
        lines:
          - 388
          - 415
        sha256: 9618e4c61edcc9bdf2c363a7c0df142288a0fa6feed07155594b9e6e3b56d7e5
        licence: Apache-2.0
        note: PresentPassNode in PassNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/ResourceNode.cpp
        lines:
          - 74
          - 99
        sha256: a571120119259d34ae24daba152bd4afda976db6de3f3799b055edd1e20754f0
        licence: Apache-2.0
        note: hasActiveWriters in ResourceNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/ResourceNode.cpp
        lines:
          - 139
          - 145
        sha256: ab96e7abe4f62b18ff30a88c08fc9326ea378e15b3e82f640773e3d2cd11a12c
        licence: Apache-2.0
        note: resolveUsage in ResourceNode.cpp
      - kind: code
        repo: google/filament
        commit: e0f90eb519105fa148c750c0f771fce2404043ed
        path: filament/src/fg/FrameGraphResources.cpp
        lines:
          - 31
          - 58
        sha256: 406bb1263b3bdc8c1926c69af014104aba93917133f27191c2506d86b2ced7af
        licence: Apache-2.0
        note: getResource in FrameGraphResources.cpp
  - id: blinue-magpie
    variant: Magpie effect passes
    repo: Blinue/Magpie
    commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
    tech: C++ / C
    licence: GPL-3.0
    summary: Magpie, a Windows window upscaler, compiles effect files into ordered compute passes with declared input and output textures, sizes intermediate textures from expressions, and dispatches each pass over the output in 8x8 blocks.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/include/EffectDesc.h
        lines:
          - 69
          - 107
        sha256: 679c03d8cd47a489a8c6f4cbcc5cef9ad6c9e4b7645d88ccd09d689fee6c4328
        licence: GPL-3.0
        note: EffectPassDesc in EffectDesc.h
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 875
          - 916
        sha256: 4b4a4259bcc3097f0f20729721289105c662dd6805466d15bf92f1b78d543420
        licence: GPL-3.0
        note: passNumbers in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 942
          - 996
        sha256: ae0c486a33ad1a33f49ae410185f409bf7054ec96a2c2127a475d006e65accfb
        licence: GPL-3.0
        note: texNames in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1078
          - 1117
        sha256: 11831558136e5a9251264569030add8a46e6d8c7e700d163d7f2d5fcd0e4ffd7
        licence: GPL-3.0
        note: PSStyle in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1161
          - 1181
        sha256: 6640d5757e6a826b070bc6240d216a805b22d3a077190a57257166d20cc5f99c
        licence: GPL-3.0
        note: passDesc in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1239
          - 1246
        sha256: 6cc179e5c3b4657c0444cf2ed81ed94f4ef04c7858bb0f65bc4a51b3e0692991
        licence: GPL-3.0
        note: Rmp8x8 in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1347
          - 1391
        sha256: 8b9efcda2dd10dc909aa110ec430aafe447158673229c5480a25684257b4326c
        licence: GPL-3.0
        note: gxy in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1441
          - 1455
        sha256: 13b2da433803670d48f69873f3b9849260b741779ba4289549979b5ef2f92483
        licence: GPL-3.0
        note: blockStartExpr in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1549
          - 1586
        sha256: 8a3d4edf2375c764aef7e198bdfe4267a20ebad378cf97addd0990acfdeffa0a
        licence: GPL-3.0
        note: CompileComputeShader in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectCompiler.cpp
        lines:
          - 1768
          - 1789
        sha256: d3d4adf50187bfb8003d31b06c3cf47ba8aa584fdba707945214966b88920320
        licence: GPL-3.0
        note: outputDesc in EffectCompiler.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 62
          - 106
        sha256: f5a7e922b4b5e71f19e1ca711c82b979217a42a84f372ec0574fda98171623f3
        licence: GPL-3.0
        note: _textures in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 107
          - 166
        sha256: 549bd5b949dad7c54f41c4739ee0fcc0c8cc06dbeebd0999fc08862b4f55253c
        licence: GPL-3.0
        note: _shaders in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 188
          - 236
        sha256: b28e8046da5871104ca934e4fed2a8932b740190180d939423c97b519a5e5520
        licence: GPL-3.0
        note: ResizeTextures in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 238
          - 295
        sha256: a113a8a73f29e225df7452ff3819da80e61ac1e456a79970e3e2022e608230ec
        licence: GPL-3.0
        note: anyChange in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 300
          - 355
        sha256: 9ddb7786e5318640cd68ed9cb2bb8950b60425d4e43bb499f1e64aea18dce51f
        licence: GPL-3.0
        note: _CalcOutputSize in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 356
          - 405
        sha256: 19824b845d745d5e5ca90179b2a5ee2fdcc2741c183be2a7165d8211d33ed6a7
        licence: GPL-3.0
        note: _dispatches in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 439
          - 464
        sha256: acc4b07147cba6418f0207c5efa376cfee4b949dcc435abde09d0c268bffc169
        licence: GPL-3.0
        note: constants in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 171
          - 178
        sha256: 3048b5ff137cb4b2f241d0c10d87a9882ca96bf3f3e41834b18b074c00b28092
        licence: GPL-3.0
        note: Draw in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 532
          - 542
        sha256: b7ac3bcd253b93ae5fd6659243533c3ffffd1370b8abfa284ba0e297b3869157
        licence: GPL-3.0
        note: _DrawPass in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/EffectDrawer.cpp
        lines:
          - 623
          - 630
        sha256: d4308dae22506134a7a531054afff6dfb57e3c35dfdb38f9a61f36e8be6196bf
        licence: GPL-3.0
        note: _PrepareForDraw in EffectDrawer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 540
          - 566
        sha256: 2350683a28c4295083cb15595004a8185e67f25da95ef10063b309aa139462a5
        licence: GPL-3.0
        note: cso in Renderer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 610
          - 663
        sha256: a870906854bf5bd586c703baf6320f637c2e51e9ed5698d566a1bdf2f2789fcf
        licence: GPL-3.0
        note: _AppendBicubic in Renderer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 665
          - 724
        sha256: 7e8f8c7ddcbb90c2597c36f81f1ab968f9321e9d1ce96541dfa8a0e6ff9e41ae
        licence: GPL-3.0
        note: _ResizeEffects in Renderer.cpp
      - kind: code
        repo: Blinue/Magpie
        commit: 3f421b58f11ade67221ec9bdb5e303cafa0b525b
        path: src/Magpie.Core/Renderer.cpp
        lines:
          - 1007
          - 1060
        sha256: 6c73f5152946791b7e53eef4a53fb908584c52535c803ae65a74c4d3841c81c8
        licence: GPL-3.0
        note: _BackendRender in Renderer.cpp
related:
  - rendering.visibility-buffer
  - rendering.clustered-light-culling
  - rendering.draw-call-sort-keys
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

A set of passes recorded each frame, each with a setup step that declares the resources it creates, reads and writes, and an execute callback. Imported resources such as the swap chain image. A backend able to create and destroy textures and insert barriers.

## Reference mechanism

Filament records passes and resources as nodes in a dependency graph: a read adds an edge from the resource to the pass, a write adds an edge from the pass to a new version of the resource, so writing the same texture twice gives two distinct nodes and the order between writers is explicit. Culling starts by counting, for every node, how many edges leave it. Nodes with a count of zero are pushed on a stack, and each one popped is culled and decrements the count of the nodes feeding it, which may push them in turn. Passes marked as having side effects, and the final present pass, are kept by construction. After culling, the graph walks the surviving passes in order and records, for every resource, the first pass that uses it and the last, so the backend can create the texture just before its first user and destroy (or return to a pool) after its last, and can tell the GPU it may discard contents at the start or end of a render pass. Magpie shows the same declarative idea in a smaller setting: each effect pass names its input and output textures, intermediate sizes are computed from expressions over the input size, and the passes run in order as compute dispatches.

## Data contract

Resource handle: index plus version. Pass node: name, declared reads, declared writes, side-effect flag, execute callback. Resource node: descriptor (size, format, usage), first and last user, imported flag. Graph: nodes and edges; cull(); compile() fills lifetimes; execute() runs surviving passes.

## Implementation sequence

1. Each frame, reset the graph and add passes; in each setup, declare created, read and written resources.
2. Record reads as resource-to-pass edges and writes as pass-to-new-version edges.
3. Mark the present pass and passes with side effects as roots.
4. Count outgoing edges, cull zero-count nodes with a stack, and propagate the decrements.
5. For every surviving resource, record its first and last user pass.
6. Execute passes in order: create resources at their first use, insert the barriers implied by read and write, destroy or recycle after the last use.

## Pitfalls and failure modes

A pass that writes something consumed outside the graph (a readback, a debug capture) is culled unless marked as a side effect. Writes without versioning hide read-after-write hazards, because two writers look like one node. Imported resources must not be destroyed by the graph. Rebuilding the graph every frame is fine, but allocating new GPU memory every frame is not; pool transient textures by descriptor.

## Performance notes

Graph building and culling are linear in nodes and edges and cost microseconds for typical frames of tens of passes. The win is memory: transient targets with disjoint lifetimes can share storage, and unused passes cost nothing. No numbers were measured for this card.

## Test vectors

Passes A writes T1, B reads T1 and writes T2, C writes T3, Present reads T2: C and T3 are culled, A and B survive. T1's first user is A and last user is B. If C is marked as a side effect it survives even though nothing reads T3.

## Alternatives

Hand-ordered passes with manually managed targets are simpler for small renderers but break as features are added. Explicit barrier tracking without a graph works but leaves culling and aliasing to the programmer. Some engines compile the graph once and reuse it while the pass set is stable.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: google/filament (Apache-2.0), Blinue/Magpie (GPL-3.0), read at the pinned commits above. This card is the registry's own description of that code.
