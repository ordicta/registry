---
id: animation.vertex-animation-textures
title: Playing baked vertex animation from a texture on thousands of instances
summary: Bake every vertex's movement for each frame into a texture row, then let the vertex shader of each instanced copy look up two rows and blend them, using per-instance start time, frame range and flags.
domain: animation
tags:
  - animation
  - vertex-shader
  - instancing
  - baked
  - crowds
  - discovered-via-blueprintbin
status: draft
diagram:
  file: vertex-animation-textures.svg
  alt: 'Outline of Playing baked vertex animation from a texture on thousands of instances. Left: the 6 steps of the implementation sequence in order, from "Give every vertex a unique column coordinate in a second UV set" to "Blend the normal the same way and rebuild tangents from it". Right: the implementation it describes: Godot VAT multi-mesh plugin (antzGames/Godot_Vertex_Animation_Textures_Plugin). Bottom: the main cost note.'
references:
  - kind: code
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
    lines:
      - 78
      - 118
    sha256: fbff48a3b12db0c12797ec378d8d85987f2fd58a9246cc30e5edb8a59bdfe3ac
    licence: MIT
    note: get_current_timestamp in vat_multi_mesh_instance_3d.gd
  - kind: code
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
    lines:
      - 315
      - 352
    sha256: ecda491b8f5ff2f4b461c1c72647929885cfb212828027d5ba468a3306640b55
    licence: MIT
    note: get_current_frame_from_instance in vat_multi_mesh_instance_3d.gd
  - kind: code
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
    lines:
      - 355
      - 394
    sha256: 4df615b640c18d1d772a6f8bc5bd0a0913d6971f57489463fa9e0c0ea5619a12
    licence: MIT
    note: _encode_color_channel_red in vat_multi_mesh_instance_3d.gd
  - kind: code
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    path: addons/godot_vat/shaders/vat_multiple_anims.gdshader
    lines:
      - 69
      - 122
    sha256: b75563ccc61d1b7d4264261f3e0c9778050d593a369e3d07959e0bdf91061c82
    licence: MIT
    note: current_frame_raw in vat_multiple_anims.gdshader
  - kind: code
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    path: addons/godot_vat/shaders/vat_multiple_anims.gdshader
    lines:
      - 124
      - 159
    sha256: 8c74a9d364e8e4611446d365bcb4600142bf5efca03635759e0331087ca49ebb
    licence: MIT
    note: frame_floor_uv_offset in vat_multiple_anims.gdshader
implementations:
  - id: antzgames-godot-vertex-animation-textures-plugin
    variant: Godot VAT multi-mesh plugin
    repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
    commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
    tech: Godot shader / GDScript
    licence: MIT
    summary: A multi-mesh node stores for each instance a start frame, end frame, start time, frame rate and a packed looping, blended and reversed flag; the shader turns the elapsed time into a fractional frame and reads an offset texture and a normal texture at the floor and ceiling rows, mixing them.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 11
          - 53
        sha256: e8637197bd15a3ee8568de997b23e3aeebadace98e3b1750e4aec138fa88c7fe
        licence: MIT
        note: default_fps in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 78
          - 118
        sha256: fbff48a3b12db0c12797ec378d8d85987f2fd58a9246cc30e5edb8a59bdfe3ac
        licence: MIT
        note: get_current_timestamp in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 124
          - 179
        sha256: 0864e76d7295d986dec7ee407a080bf3496fe436983b70dec1cb3272fec34d03
        licence: MIT
        note: reset_one_shot in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 201
          - 213
        sha256: 25a28eb55d3c422ffaa41446ac50d6c702ce6ed9eb9f8e2ccd8c768764cfc8f4
        licence: MIT
        note: get_animation_from_instance in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 315
          - 352
        sha256: ecda491b8f5ff2f4b461c1c72647929885cfb212828027d5ba468a3306640b55
        licence: MIT
        note: get_current_frame_from_instance in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/vat_multi_mesh_instance_3d.gd
        lines:
          - 355
          - 394
        sha256: 4df615b640c18d1d772a6f8bc5bd0a0913d6971f57489463fa9e0c0ea5619a12
        licence: MIT
        note: _encode_color_channel_red in vat_multi_mesh_instance_3d.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/src/vat_animation_track.gd
        lines:
          - 9
          - 30
        sha256: d2d6ec14c131042f557b14845721dab75888bb046c57e3e4a2a794699e45fa40
        licence: MIT
        note: framerate in vat_animation_track.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/shaders/vat_multiple_anims.gdshader
        lines:
          - 40
          - 48
        sha256: 3a009049d9b5a7366cf0eca4f0b4bb301fc46be756a52bd12f5aab29fc57c763
        licence: MIT
        note: offset_map in vat_multiple_anims.gdshader
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/shaders/vat_multiple_anims.gdshader
        lines:
          - 69
          - 122
        sha256: b75563ccc61d1b7d4264261f3e0c9778050d593a369e3d07959e0bdf91061c82
        licence: MIT
        note: current_frame_raw in vat_multiple_anims.gdshader
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/shaders/vat_multiple_anims.gdshader
        lines:
          - 124
          - 159
        sha256: 8c74a9d364e8e4611446d365bcb4600142bf5efca03635759e0331087ca49ebb
        licence: MIT
        note: frame_floor_uv_offset in vat_multiple_anims.gdshader
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/src/vat_visual_shader.gd
        lines:
          - 30
          - 55
        sha256: c2f17d731442ddbd8a380815585e0d6e20a3ad624b674cf8aa222bec3ed6abf5
        licence: MIT
        note: _get_global_code in vat_visual_shader.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/src/vat_visual_shader.gd
        lines:
          - 57
          - 105
        sha256: b634db19222653cd128e3455c3518c64a5ccedd62210e75814614b139d9af53b
        licence: MIT
        note: _get_code in vat_visual_shader.gd
      - kind: code
        repo: antzGames/Godot_Vertex_Animation_Textures_Plugin
        commit: 7659ea7eca6b4df443dc2c2b9b6367020fdab60f
        path: addons/godot_vat/src/vat_visual_shader.gd
        lines:
          - 107
          - 132
        sha256: ff773928807e4d5d7725d478e0983dd153e1171825a7df4da8cb55886eb3bc22
        licence: MIT
        note: output_vars in vat_visual_shader.gd
related:
  - animation.linear-blend-skinning
  - rendering.gpu-driven-indirect-draws
  - rendering.multi-draw-batching
  - rendering.octahedral-impostors
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The original skinned character and its animation clips, kept as the source for re-baking textures."
  - "The instancing and culling code that already draws the crowd. Each instance only gains frame data."
---

## Inputs and assumptions

A mesh whose vertices carry a second UV that addresses their column in a texture, an animation baked offline into two textures with one row per frame (a position-offset map and a normal map), and a batch of instances each with its own animation settings. A shader stage that can read textures in the vertex shader.

## Reference mechanism

The baking step plays the animation once and, for every frame, writes each vertex's offset from the rest pose into one row of a float texture, with a matching row of normals mapped from -1..1 into 0..1. At runtime the mesh is drawn as a multi-mesh: one draw for many copies, with no skeleton. Each instance carries two small vectors the shader can see. One holds a per-instance frame offset, a start frame, an end frame and a fade value. The other holds the packed flags, the instance's start timestamp and its frame rate. The three flags (looping, blended, reversed) are packed as decimal digits of one float and recovered in the shader with a floor and modulo per digit. In the vertex shader the elapsed time since the start timestamp is turned into progress through the track: elapsed times frame rate divided by the number of frames. For a looping track the fractional part is used. Multiplying by the frame count gives a fractional frame, and the instance's frame offset shifts where it starts so copies do not move in lockstep. A one-shot track clamps to its last frame and a looping one wraps back to the start frame. The frame is split into a floor and a ceiling; each becomes a row address (frame plus a half pixel, divided by the texture height), and both rows are read at the vertex's own column. The two offsets are mixed with the fractional part, added to the rest position, and the same mix is applied to the normal. The result plays smoothly at any frame rate without a per-frame CPU cost. The CPU side can reproduce the same arithmetic to ask which frame an instance is on, for example to fire events.

## Data contract

Textures: offset map (width = vertex count, height = frame count, RGB = offset) and normal map of the same size. Per instance: { frameOffset, startFrame, endFrame, fade } and { flags, startTime, frameRate }. Shader output: position = rest + mix(row[floor], row[ceil], fract), normal = mix of two normal rows decoded as 2n - 1. Row address v = (frame + 0.5) / height.

## Implementation sequence

1. Give every vertex a unique column coordinate in a second UV set.
2. Bake the animation: for each frame, write the vertex offsets into one row of the offset map and the normals into the normal map, noting the first and last row of every named track.
3. Draw the mesh as a multi-mesh and store each instance's start time, frame range, rate and flags in its custom data.
4. In the vertex shader, convert elapsed time to a fractional frame, wrapping or clamping by the looping flag.
5. Read the two nearest rows at the vertex column, mix by the fractional part, and add the offset to the vertex.
6. Blend the normal the same way and rebuild tangents from it.
7. Offset each instance's start time or frame so a crowd does not move in step.

## Pitfalls and failure modes

Texture filtering across rows blends frames of different tracks, so sample with nearest filtering and mix by hand. Using the wrong half-pixel offset reads the neighbouring frame and makes a visible hitch. Float textures with too little precision make vertices wobble; keep the offsets in a range the format can store. The animation moves vertices from their rest pose, so the baked mesh's bounding box must be enlarged or the instances will be culled while visible. Changing the frame rate without changing the start timestamp makes the animation jump. A decimal-digit packed flag float must be rounded before extracting digits.

## Performance notes

One draw call for any number of instances, and two extra texture reads for position and two for normals per vertex. Memory is vertices times frames times the texel size, which is why long clips on dense meshes get heavy. No measurements were taken for this card.

## Test vectors

Track with start frame 10 and end frame 49 (40 frames of frame rate 20): after 1 second progress is 20 / 40 = 0.5, so a looping instance is at frame 30 and a one-shot is also at 30. After 3 seconds a looping instance wraps to progress 0.5 (frame 30) while a one-shot has clamped at frame 49. Row address of frame 30 in a 128-row texture: (30 + 0.5) / 128 = 0.2383.

## Alternatives

Skeletal skinning on the GPU keeps memory small and allows blending, but costs bone matrices per instance and scales worse for crowds. Baking a skeleton's bone matrices into a texture (bone animation textures) keeps the skeleton but also avoids per-instance CPU updates. Flipbook impostors replace the mesh with pre-rendered sprites at a distance. Vertex animation textures suit cloth, soft bodies and destruction that a skeleton cannot express.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: antzGames/Godot_Vertex_Animation_Textures_Plugin (MIT), read at the pinned commits above. This card is the registry's own description of that code.
