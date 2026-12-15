---
id: rendering.single-pass-downsampler
title: Single-pass mip chain downsampling
summary: Build a texture's whole mip chain in one compute dispatch; each workgroup reduces its own 64 x 64 tile to a single value in groupshared storage, and an atomic counter lets the last group to finish build the remaining small levels.
domain: rendering
tags:
  - mipmaps
  - compute-shader
  - downsampling
  - gpu
  - atomic-counter
status: draft
diagram:
  file: single-pass-downsampler.svg
  alt: Left, a source image split into a 4 by 4 grid of 64 by 64 pixel tiles, each handled by its own workgroup. Each tile is shown shrinking through six levels, 32, 16, 8, 4, 2 and 1 pixel wide, inside the workgroup. A global counter box counts finished workgroups from 1 to 16; the workgroup that reads 15 is highlighted as the last one. It gathers the 1 pixel results of all tiles, a 4 by 4 image, and builds the remaining levels down to 1 by 1. Right, the steps of the single dispatch.
demo:
  id: spd
  animated: true
references:
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 811
      - 835
    sha256: af5993e89fbd54a188c91fef64160c07a427314d249cb79df9eb00baca2d67c6
    licence: MIT
    note: The main function - map the 256 threads to a 16 x 16 pattern, build the first two levels, then the next four inside the workgroup; stop if no more levels are wanted; otherwise only the last workgroup to arrive continues, resets the counter, and builds levels 6 to 11 from the level-5 image.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 391
      - 400
    sha256: c9a022a4b8fad826e5609d7ea83cc5e091543363e77d02c0f0d72274f155a687
    licence: MIT
    note: Electing the last workgroup - thread 0 adds 1 to a global atomic counter, the group waits at a barrier, and every group except the one that saw the value (number of groups - 1) exits.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 557
      - 608
    sha256: 3b4bc581ebe21d2802f4905bbc370eac7793be905706d4b8c850214f9b920e85
    licence: MIT
    note: First two levels without wave operations - each thread reduces four 2 x 2 squares of the source in its tile's four quadrants and writes them to the first output level, then the results pass through shared memory so a quarter of the threads write the next level.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 792
      - 809
    sha256: 7d53842c2ceb81d105bb0d2220fbe1e48f6f478261251a35059fa898ee22d640
    licence: MIT
    note: The next four levels - each one after a workgroup barrier, each stopping early if the requested level count is reached.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 762
      - 790
    sha256: 8f9b5741c7f4e9c62adce8552bae1544ce12555475326a2488f7e1117423e39e
    licence: MIT
    note: The last workgroup's first step - read 4 x 4 texels of the level-5 image per thread (written by all groups), reduce them to levels 6 and 7 and keep the result in shared memory.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 327
      - 351
    sha256: ed3154ccccdd16d5156f91d3c106f5191f22d9f05c18d745495abca8014fe39d
    licence: MIT
    note: CPU setup - one workgroup per 64 x 64 tile of the rectangle being updated, the tile offset of that rectangle, and a level count of floor(log2(larger side)) capped at 12 unless given.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 100
      - 112
    sha256: 1d52c8c294e755437b6ed0f62747a68f8ec1ae82a107c0eed188bf80c5ffb391
    licence: MIT
    note: Integration notes for resources - up to 12 output levels declared coherent (globallycoherent in HLSL), and a global atomic counter that must start at 0, is reset by SPD after each run, and needs one entry per slice.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 129
      - 133
    sha256: 38b8b1d602612c4dec14454fca5157cc2d89b9331b1cd9623bb091c516054588
    licence: MIT
    note: Constants - the level count, and the number of workgroups counted over x and y only, not slices, because each slice has its own counter.
  - kind: code
    repo: GPUOpen-Effects/FidelityFX-SPD
    commit: 7c796c6d9fa6a9439e3610478148cfd742d97daf
    path: ffx-spd/ffx_spd.h
    lines:
      - 158
      - 159
    sha256: 699fe0fe41452c793ed9611d84ac80e8deb53399bdbd16a500b9d5eb9c36b11a
    licence: MIT
    note: Shared memory - a 16 x 16 array of intermediate values and one counter value per workgroup.
  - kind: doc
    title: AMD GPUOpen, FidelityFX Single Pass Downsampler (SPD)
    url: https://gpuopen.com/fidelityfx-spd/
  - kind: doc
    title: FidelityFX SPD README (at the pinned commit)
    url: https://github.com/GPUOpen-Effects/FidelityFX-SPD/blob/7c796c6d9fa6a9439e3610478148cfd742d97daf/README.md
related:
  - rendering.two-pass-occlusion-culling
  - rendering.mip-chain-bloom
  - rendering.histogram-auto-exposure
  - rendering.screen-space-reflections
  - rendering.dual-kawase-blur
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Many rendering effects need a texture together with a chain of smaller copies, each half the width and height of the one before: mipmaps for texture filtering, a depth pyramid for occlusion culling, a colour pyramid for bloom or blurry reflections, and a 1 x 1 average for auto exposure. The usual way runs one GPU pass per level, and each pass must wait for the previous one to finish writing, so a 4096 texture means 12 passes with a pipeline stall between each, many of them on tiny images that leave most of the GPU idle. AMD's FidelityFX Single Pass Downsampler (SPD) builds up to 12 levels in one compute dispatch. Inputs: a source texture up to 4096 x 4096 (or a slice of an array or cube), a reduction function chosen by the user that turns four values into one (average for colour, minimum or maximum for depth), a rectangle to update, and a small buffer holding one atomic counter per slice. It assumes the GPU supports compute shaders, groupshared memory and atomic adds visible across workgroups.

## Reference mechanism

The dispatch launches one workgroup of 256 threads for every 64 x 64 tile of the source. Each workgroup can finish six levels on its own: its 64 x 64 tile becomes 32 x 32, 16 x 16, 8 x 8, 4 x 4, 2 x 2 and finally 1 x 1, and none of that needs data from any other tile.

For the first level, each thread reads four 2 x 2 squares of the source (one in each quarter of the tile), reduces each square to one value and writes it out. For the next level the values pass between threads, either through wave operations that let neighbouring threads swap registers or through groupshared memory (a small on-chip scratchpad shared by the workgroup) with a barrier, and a quarter of the threads write the results. The next four levels follow the same pattern, each after a barrier, with fewer threads active each time, until one value per tile is written to level 5. The code remaps the threads to a 16 x 16 pattern and staggers some writes into shared memory; its comments say the staggering is there to reduce bank conflicts (several threads hitting the same memory bank at once).

At that point level 5 of the whole image exists, but it is spread over many workgroups. The remaining levels need all of it, and a GPU cannot make one workgroup wait for the others. SPD's trick: thread 0 of every workgroup adds 1 to a global atomic counter after its writes, and the group waits at a barrier. The workgroup that reads back the value equal to (number of groups - 1) knows every other group has finished; all others exit. That last group resets the counter to 0 for next time, reads the level-5 image (at most 64 x 64 texels, since the source is at most 4096 wide), and runs the same in-group reduction to build levels 6 to 11. If fewer than seven levels are requested, every group stops after its own work and the counter is never touched.

On the CPU, a setup function counts the 64 x 64 tiles covering the rectangle to update (so only the changed part of an atlas needs work), passes the tile offset to the shader, and picks the level count as floor(log2 of the larger side), capped at 12, unless the caller asks for fewer.

## Data contract

Inputs: source texture (or array slice), coherent read-write views for up to 12 output levels (the last group reads level 5 back), a buffer with one 32-bit atomic counter per slice (cleared once after creation), and constants: level count, number of workgroups and tile offset. User functions: load from the source, load and store intermediate values in groupshared memory, store to a level, and the four-to-one reduction. Dispatch size: one 256-thread workgroup per 64 x 64 tile, by slice count. Groupshared memory: 16 x 16 values per workgroup.

## Implementation sequence

1. Write the reduction (average, minimum or maximum) and the load and store hooks for your formats.
2. On the CPU, call the setup with the rectangle to get the dispatch size, tile offset, group count and level count.
3. Create the counter buffer and clear it once; the shader resets it after each use.
4. In the shader, map thread index to a 16 x 16 position, build the first level from four 2 x 2 source squares per thread, then the second through groupshared memory or wave operations.
5. Build levels 2 to 5 inside the group, with a barrier before each.
6. If more levels are needed: thread 0 increments the counter, barrier, and every group except the last exits.
7. The last group resets the counter, reads level 5 back, builds levels 6 and 7 from 4 x 4 texels per thread, then levels 8 to 11 with the in-group steps.
8. Declare the output levels and the counter coherent (globallycoherent in HLSL) as the integration notes do, so the last group sees the other groups' writes.

## Pitfalls and failure modes

If the outputs and counter are not declared coherent, the last group can read stale level-5 values, and the small levels may come out wrong on some GPUs and not others. Sources wider than 4096 need more than 12 levels and are not supported by this version. Odd sizes need a decision about borders: the user's load function must clamp or pad reads outside the image, or edge texels get averaged with garbage. A depth pyramid for occlusion culling must use min or max, not average, or objects get culled wrongly. Sharing one counter between two dispatches running at the same time breaks the election; the notes ask for one counter per slice, and the group count passed in must count x and y only, not slices. The README notes a driver issue on DirectX 12 with the packed path without wave operations on older drivers.

## Performance notes

One dispatch replaces one pass per level, removing the barriers between levels and keeping intermediate values in on-chip memory instead of writing and rereading them. Only the last 6 levels run on a single workgroup, and they are tiny (64 x 64 and smaller). The README recommends the wave-operation path where supported, the half-precision packed path when precision allows, and a linear sampler for loading the source when the reduction is an average. No measured numbers.

## Test vectors

Worked from the setup function on 15 Dec 2026 (full rectangle, automatic level count). 4096 x 4096: 64 x 64 workgroups (4096 groups), 12 levels. 2048 x 2048: 32 x 32 groups (1024), 11 levels. 1920 x 1080: 30 x 17 groups (510), 10 levels. 1000 x 600: 16 x 10 groups (160), 9 levels. 64 x 64: 1 group, 6 levels, so the counter is never used. The rectangle starting at (100, 130) with size 300 x 200: tile offset (1, 2), 6 x 4 groups (24), 8 levels.

## Alternatives

One pass per level (pixel or compute shader): simple and portable, but many dependent passes on small images. Hardware mipmap generation (for example glGenerateMipmap): convenient, but the reduction is fixed to an average and the method depends on the driver. Two dispatches (first 6 levels, then the rest) without the atomic counter: avoids cross-group coherence at the cost of one more pass. Later versions of SPD ship inside the AMD FidelityFX SDK.
