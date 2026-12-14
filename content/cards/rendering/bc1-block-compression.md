---
id: rendering.bc1-block-compression
title: BC1 (DXT1) texture block compression
summary: Store a colour texture in 4 x 4 blocks of 8 bytes each - two 16-bit endpoint colours and a 2-bit index per pixel - so the GPU samples it directly at 4 bits per pixel instead of 24 or 32.
domain: rendering
tags:
  - textures
  - compression
  - gpu-memory
  - bc1
  - dxt1
status: draft
diagram:
  file: bc1-block-compression.svg
  alt: "Left, a 4 by 4 block of pixels in shades between an orange and a dark brown. Beside it, the block's 8 bytes: colour 0 and colour 1 as 16-bit 5:6:5 values, then sixteen 2-bit codes. Under that, the palette the codes index: colour 0, colour 1, a two-thirds blend and a one-third blend, all on one straight line in RGB between the two endpoints, with each pixel snapped to the nearest of the four. A note gives the size: 48 bytes of RGB become 8 bytes. Right, stb_dxt's steps, from finding the main colour axis to writing the larger endpoint first."
demo:
  id: bc1
  animated: true
references:
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 1
      - 61
    sha256: 3d62168eaeb791698c3d5f7983f33f43eccd981ac18c02b7879072e2d3cb67ed
    licence: MIT or public domain
    note: Header - authorship, usage (one call per padded 4 x 4 RGBA block, constant alpha required), version history and the normal and high-quality mode flags.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 166
      - 219
    sha256: f98a44d4c1effd5be98ab634bd1cb7a24cfd89796a1c0248210201399c8723fc
    licence: MIT or public domain
    note: 565 packing and unpacking (bit replication back to 8 bits), the one-third and two-thirds blends, and building the four-colour palette from two endpoints.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 222
      - 262
    sha256: bb9be99f6289d0c889d5799f01d928e332c969cd668915c290aa9765f06429ae
    licence: MIT or public domain
    note: Index choice - project every pixel onto the line between the endpoints and pick the nearest of the four palette entries with three threshold compares.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 265
      - 369
    sha256: 32f80a7b96da84ebf73e5532bdf5b4f968f90f689b6bdd4c59fa126d87344698
    licence: MIT or public domain
    note: First guess at the endpoints - colour covariance of the 16 pixels, four power iterations for the main axis (luma weights if the spread is tiny), then the two pixels furthest along it.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 404
      - 478
    sha256: b7d0a667ed34b6817b3a74b152a3069639c9cd50447fc76a955d28d6e825a8a2
    licence: MIT or public domain
    note: Refinement - with the indices fixed, solve a 2 x 2 least-squares system for the best endpoints and quantise them to 565; single-index blocks use the best single-colour tables instead.
  - kind: code
    repo: nothings/stb
    commit: 21866938dc8288aec83f31bb02e655a0d3847cd7
    path: stb_dxt.h
    lines:
      - 481
      - 546
    sha256: 85f39973153b18c822eab7b996ba5815037420eeea482e35fbb3fb688261f901
    licence: MIT or public domain
    note: The whole block - constant-colour shortcut, guess, match, refine once (twice in high-quality mode), then write the larger endpoint first, flipping indices if it had to swap.
  - kind: doc
    title: EXT_texture_compression_s3tc, the DXT1 block layout and decode rules (OpenGL Registry)
    url: https://github.com/KhronosGroup/OpenGL-Registry/blob/6af574a14089ccfee87efe230ebcdd8742859813/extensions/EXT/EXT_texture_compression_s3tc.txt#L675-L717
  - kind: doc
    title: Microsoft, Texture block compression in Direct3D 10 (BC1)
    url: https://learn.microsoft.com/en-us/windows/win32/direct3d10/d3d10-graphics-programming-guide-resources-block-compression
related:
  - voxels.palette-compression
  - rendering.oklab-colour-space
  - rendering.perceptual-downscaling
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

An RGB texture (albedo, terrain colour, UI art, sprite sheets) whose width and height are padded to a multiple of 4, because the format works on 4 x 4 pixel blocks. The GPU has to support the format, and support varies by device, which is why loaders for Basis Universal KTX2 files choose between several block formats (BC1 among them) at load time. Compression happens offline or at load time; the GPU only decodes, in the texture hardware, and the texture stays compressed in GPU memory.

## Reference mechanism

A block of 16 pixels is stored as 8 bytes: two colours in 16-bit 5:6:5 form (5 bits red, 6 green, 5 blue), then 32 bits holding a 2-bit code per pixel. The OpenGL extension spells out the decode. If the first stored colour, read as a 16-bit number, is larger than the second, the four codes mean colour 0, colour 1, two thirds of the way from 0 to 1 and one third of the way; otherwise the codes mean colour 0, colour 1, their midpoint and black (transparent in the RGBA variant). Microsoft's page gives the size: 48 bytes of 8-bit RGB become 8 bytes.

The hard part is the encoder: choosing two endpoints so that every pixel is close to one of four evenly spaced colours on the line between them. stb_dxt (Fabian Giesen's encoder, ported to C by Sean Barrett) does it in steps. If all 16 pixels are identical it looks the colour up in precomputed tables that pick two 565 endpoints whose one-third blend hits that colour as closely as possible. Otherwise it finds the mean and the covariance of the pixels, runs four power iterations to get the main direction the colours spread along (falling back to luma weights when the spread is tiny), and takes the two pixels furthest apart along that direction as the endpoints. It then rebuilds the four-colour palette and gives every pixel the nearest code by projecting it onto the endpoint line and comparing with three midpoints. A refinement step keeps those codes fixed and solves a small least-squares problem for the endpoints that minimise the error, quantises them back to 565 and re-matches; it runs once, or twice in high-quality mode, and stops early if nothing changed. Finally it writes the larger endpoint first so decoders use the four-colour table, swapping the endpoints and flipping every code if needed.

## Data contract

In: 16 RGBA pixels, 8 bits per channel, row-major. stb does not store alpha for BC1, but its constant-block test compares whole 32-bit pixels, so give alpha one constant value; it also expects you to pad partial blocks yourself. Out: 8 bytes - colour 0 (2 bytes, little-endian), colour 1 (2 bytes), 32 bits of codes with pixel (x, y) in bits 2(4y + x) and 2(4y + x) + 1. A texture of w x h takes ceil(w / 4) x ceil(h / 4) x 8 bytes. Decoded colours have at most 32 levels of red and blue and 64 of green per block, plus the two blends.

## Implementation sequence

1. Pad the image to a multiple of 4 (repeat edge pixels rather than filling with black, or the edge blocks pick a dark endpoint).
2. For each block, test for a single colour and use the single-colour tables if so.
3. Otherwise compute mean and covariance of the 16 colours, power-iterate for the main axis and pick the two extreme pixels along it as endpoints.
4. Build the palette (endpoints plus one-third and two-thirds blends, using the decoder's own rounding) and assign each pixel its nearest code.
5. Refine: least-squares endpoints for those codes, quantise to 565, re-match; repeat while it helps.
6. Order the endpoints so colour 0 > colour 1 (four-colour mode), flipping codes when you swap, and write the 8 bytes.
7. Generate each mip level from the full-resolution image first, then compress each level separately.

## Pitfalls and failure modes

Two endpoints per block means every 4 x 4 block holds colours from one straight line in RGB: a block containing red, green and blue at once cannot be represented, so sharp multi-colour detail (text, UI icons, pixel art) shows blocky colour smearing. Smooth gradients across many blocks band, because 565 endpoints step in levels of about 8 in red and blue. If the stored endpoints come out equal, the decoder switches to the three-colour table; that is harmless only when every code is 0 (stb writes code 0 for that case). Using the three-colour mode by accident turns code 3 black, and in the RGBA variant transparent. Data whose channels do not vary together, such as tangent-space normal maps, fits one line per block poorly; two-channel formats such as BC5 are built for that case. The specification gives the blends as exact thirds without a rounding rule, so decoders can differ by a level; stb's header notes that it matches with no rounding bias by default, following the S3TC and DX10 specifications, and offers a compile-time option to add one. Compressing sRGB colour data and sampling it as linear (or the reverse) shifts brightness: pick the sRGB format variant for colour textures.

## Performance notes

Memory and bandwidth: 4 bits per pixel, an eighth of 8-bit RGBA and a sixth of 8-bit RGB, and the texture stays compressed in GPU memory and caches. Encoding cost is per block: a 16-pixel covariance, four power iterations, a few dot products per pixel and one or two refinements; stb's header says high-quality mode is about 30-40% slower than the default. No timings were taken for this card.

## Test vectors

stb_compress_dxt_block at the cited commit, compiled and run on 14 Dec 2026 (normal mode, no alpha). A solid block of (200, 100, 50) gives bytes 26 cb 26 c3 ff ff ff ff: endpoints 0xcb26 = (206, 101, 49) and 0xc326 = (198, 101, 49) after bit replication, with every code 3, which decodes to about (200.7, 101, 49). A block whose columns are grey 0, 85, 170 and 255 gives bytes ff ff 00 00 2d 2d 2d 2d: white and black endpoints with codes 1, 3, 2, 0 across each row, so all four greys come back exactly. A red and blue checkerboard gives bytes 00 f8 1f 00 11 44 11 44: pure red and pure blue endpoints and codes 0 and 1 alternating, also exact. A gradient with red rising along x and green along y (0, 80, 160, 240) cannot be represented on one line: the encoder picks endpoints (214, 211, 0) and black, and both the pure red corner (240, 0, 0) and the pure green corner (0, 240, 0) get code 2, which decodes to about (142.7, 140.7, 0), an olive yellow.

## Alternatives

BC7 (16 bytes per block, several partitions and modes, much better quality at 8 bits per pixel). BC4 and BC5 for one- and two-channel data such as height maps and normal maps (stb_dxt has encoders for both). BC3 (DXT5) adds a separate alpha block. ETC2 and ASTC are the usual formats on mobile GPUs; Basis Universal (KTX2) stores one file that is transcoded at load time to whichever block format the GPU supports. Palette compression (voxels.palette-compression) is a different idea for voxel data on the CPU side.
