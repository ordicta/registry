---
id: ui.immediate-mode-ui
title: Immediate-mode UI and its renderer
summary: Describe the interface in code every frame, with each widget call returning its interaction result, and let the library turn the frame's widgets into vertex and index buffers with clipped draw commands for a tiny renderer.
domain: ui
tags:
  - immediate-mode
  - ui
  - draw-lists
  - scissor
  - debug-tools
  - discovered-via-blueprintbin
status: draft
diagram:
  file: immediate-mode-ui.svg
  alt: "Outline of Immediate-mode UI and its renderer. Left: the 6 steps of the implementation sequence in order, from \"Each frame, feed input and call new-frame\" to \"For each command, set the scissor from the clip rect, bind the texture and draw indexed at the command's offsets\". Right: the implementation it describes: Dear ImGui Vulkan backend (ocornut/imgui). Bottom: the main cost note."
references:
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 30
      - 36
    sha256: 36d9f0e178b148c1005ffb726ad7084f0a97c0d1041f8866e4f5ce042c1c0805
    licence: MIT
    note: DrawCallback_ResetRenderState in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 99
      - 105
    sha256: d75db4fd0e8758392011bf5d932ae468a790f55dd44fa67d0e36dd72a169a750
    licence: MIT
    note: FramebufferScale in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 541
      - 548
    sha256: 3bcd83990aa767320ff3ee0558157b37623422fdcc53f9c8fd8fd2928618b6fc
    licence: MIT
    note: ImGui_ImplVulkan_SetupRenderState in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 1047
      - 1082
    sha256: 05a150d923858821d98ba97a256d3b989e9202b1927f2a7215e97a0002ace241
    licence: MIT
    note: VK_PRIMITIVE_TOPOLOGY_TRIANGLE_LIST in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 1205
      - 1229
    sha256: ae26550e661a78cc8ee2170c067332498a87e9d7d69eeb2549f71bf7c4c89c65
    licence: MIT
    note: SamplerLinear in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 1415
      - 1425
    sha256: d2863e27f7d111a0b76147d55fbe0f4d70ad0adb77e856c2f2b4f330342c0a26
    licence: MIT
    note: ImGuiBackendFlags_RendererHasVtxOffset in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 1495
      - 1528
    sha256: 452a7f45c6708891535ddfed59be30c347a8b4afd40afa1d22600857160e9a2d
    licence: MIT
    note: ImGui_ImplVulkan_AddTexture in imgui_impl_vulkan.cpp
  - kind: code
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    path: backends/imgui_impl_vulkan.cpp
    lines:
      - 1546
      - 1563
    sha256: 71aed74d56d08dd11166ae5994c671e19de79602ac20e7ddc13682fc525fb8b7
    licence: MIT
    note: ImGui_ImplVulkan_DestroyFrameRenderBuffers in imgui_impl_vulkan.cpp
implementations:
  - id: ocornut-imgui
    variant: Dear ImGui Vulkan backend
    repo: ocornut/imgui
    commit: f81df82ba56d69b58adf881525f1f0ca980c3677
    tech: C++ / GLSL
    licence: MIT
    summary: "Dear ImGui's Vulkan backend draws the library's per-frame draw lists with one pipeline: triangle lists, no culling, alpha blending, a push constant scale and translate, and a scissor rectangle and texture per command."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 30
          - 36
        sha256: 36d9f0e178b148c1005ffb726ad7084f0a97c0d1041f8866e4f5ce042c1c0805
        licence: MIT
        note: DrawCallback_ResetRenderState in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 99
          - 105
        sha256: d75db4fd0e8758392011bf5d932ae468a790f55dd44fa67d0e36dd72a169a750
        licence: MIT
        note: FramebufferScale in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 541
          - 548
        sha256: 3bcd83990aa767320ff3ee0558157b37623422fdcc53f9c8fd8fd2928618b6fc
        licence: MIT
        note: ImGui_ImplVulkan_SetupRenderState in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 1047
          - 1082
        sha256: 05a150d923858821d98ba97a256d3b989e9202b1927f2a7215e97a0002ace241
        licence: MIT
        note: VK_PRIMITIVE_TOPOLOGY_TRIANGLE_LIST in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 1205
          - 1229
        sha256: ae26550e661a78cc8ee2170c067332498a87e9d7d69eeb2549f71bf7c4c89c65
        licence: MIT
        note: SamplerLinear in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 1415
          - 1425
        sha256: d2863e27f7d111a0b76147d55fbe0f4d70ad0adb77e856c2f2b4f330342c0a26
        licence: MIT
        note: ImGuiBackendFlags_RendererHasVtxOffset in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 1495
          - 1528
        sha256: 452a7f45c6708891535ddfed59be30c347a8b4afd40afa1d22600857160e9a2d
        licence: MIT
        note: ImGui_ImplVulkan_AddTexture in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/imgui_impl_vulkan.cpp
        lines:
          - 1546
          - 1563
        sha256: 71aed74d56d08dd11166ae5994c671e19de79602ac20e7ddc13682fc525fb8b7
        licence: MIT
        note: ImGui_ImplVulkan_DestroyFrameRenderBuffers in imgui_impl_vulkan.cpp
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/vulkan/glsl_shader.vert
        lines:
          - 2
          - 25
        sha256: 5f032f12729b9f3246b79cf30fc8b060205ad0a4d68d6e1f4f5905383d29f96b
        licence: MIT
        note: uScale in glsl_shader.vert
      - kind: code
        repo: ocornut/imgui
        commit: f81df82ba56d69b58adf881525f1f0ca980c3677
        path: backends/vulkan/glsl_shader.frag
        lines:
          - 2
          - 15
        sha256: 85b9139becb92c87afc21b635cf2469faa958a459e40ad460d208c9055991571
        licence: MIT
        note: _Sampler in glsl_shader.frag
related:
  - rendering.sdf-text
  - tooling.rectangle-packing
  - tooling.frame-profiler
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The game's own rendering. The UI draws last, in its own pass."
  - "Game state, which UI code reads and only changes through explicit actions."
---

## Inputs and assumptions

A frame loop. Input state for the frame (mouse position and buttons, keyboard, text). A font atlas texture. A graphics API able to draw indexed triangles with a scissor rectangle.

## Reference mechanism

In immediate mode the application does not keep widget objects. Each frame it calls functions such as Button or SliderFloat in the order the UI should appear; each call lays itself out, checks the input against its rectangle using an id derived from its label and the id stack, draws itself into the current window's draw list and returns whether it was clicked or changed. The library keeps only small bits of state between frames (which widget is hot or active, window positions, scroll), so the UI always reflects the current program state and there is nothing to synchronise. At the end of the frame each draw list holds a vertex buffer (position, UV, colour), an index buffer and a list of commands; a command names a clip rectangle, a texture id, an index offset and count and a vertex offset. The Vulkan backend shows how small the renderer can be: one pipeline with a triangle-list topology, no face culling, alpha blending with source alpha over one minus source alpha, and dynamic viewport and scissor. The vertex shader maps UI coordinates to clip space with a scale and translate passed as push constants, and the fragment shader multiplies the vertex colour by a texture sample. For each command the backend converts the clip rectangle to framebuffer pixels (applying the framebuffer scale and clamping to the target), sets it as the scissor, binds the command's texture descriptor and issues an indexed draw at the command's offsets, so meshes larger than 65,536 vertices still work with 16-bit indices.

## Data contract

Vertex: pos float2, uv float2, colour rgba8. Index: uint16 (or uint32 by configuration). Command: clip rect float4, texture id, element count, index offset, vertex offset, optional user callback. Draw data: list of draw lists, display position and size, framebuffer scale. Renderer state: one pipeline, one sampler, descriptor per texture.

## Implementation sequence

1. Each frame, feed input and call new-frame.
2. Build the UI with widget calls in code; act on their return values immediately.
3. Call render to finalise draw lists.
4. Upload all vertices and indices to per-frame buffers.
5. Set the pipeline, viewport and push constants for scale and translate.
6. For each command, set the scissor from the clip rect, bind the texture and draw indexed at the command's offsets.

## Pitfalls and failure modes

Widgets with the same label in the same scope share an id and react together; push an id or add a suffix. Rewriting the vertex buffer while the GPU still reads the previous frame's copy corrupts the UI; keep one buffer set per frame in flight. Clip rectangles in UI coordinates must be scaled for high-DPI framebuffers or the scissor is wrong. Negative or empty scissors after clamping must be skipped, not submitted.

## Performance notes

Building a debug UI of hundreds of widgets takes well under a millisecond on the CPU, and the GPU work is a handful of draws. Immediate mode trades some per-frame CPU for having no retained state to keep in sync. No numbers were measured for this card.

## Test vectors

A UI 1280 by 720 at framebuffer scale 2 drawn into a 2560 by 1440 target: a clip rect (10, 10, 110, 60) becomes scissor offset (20, 20), extent (200, 100). A clip rect partly outside the target is clamped to it. Two buttons labelled Save in one window both report clicks on either unless given different ids.

## Alternatives

Retained-mode toolkits (HTML DOM, Qt, Unity UI Toolkit) keep a widget tree with layout and styling and suit player-facing interfaces with animation and accessibility. Immediate-mode approaches suit tools and debug overlays. Hybrid libraries such as egui and Clay keep immediate-mode code with some cached layout.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: ocornut/imgui (MIT), read at the pinned commits above. This card is the registry's own description of that code.
