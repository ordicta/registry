---
id: voxels.palette-compression
title: Palette-compressed voxel chunks
summary: Store a chunk's blocks as small indices into a per-chunk list of the block types it actually uses, packed a few bits each into 64-bit words, and widen the indices only when the list outgrows them.
domain: voxels
tags:
  - palette
  - bit-packing
  - chunk-storage
  - compression
  - minecraft
status: draft
diagram:
  file: palette-compression.svg
  alt: "Left, a 4 by 4 corner of a chunk section with block names: stone, dirt, grass and air. An arrow leads to a palette table that maps index 0 to air, 1 to stone, 2 to dirt and 3 to grass, and then to the same grid holding small indices instead of full ids. Below, a 64-bit word is drawn as sixteen 4-bit cells, and a second word as twelve 5-bit cells with 4 grey unused bits at the end, labelled no value straddles two words. Right, a ladder of states: one type uses 0 bits, 2 to 16 types use 4 bits, up to 256 types use 5 to 8 bits, and more than that switches to direct global ids."
demo:
  id: palette
  animated: true
references:
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/PaletteContainer.js
    lines:
      - 73
      - 99
    sha256: 19b1014078c731406ed5d46d8ffd433825717da747fb2405ed01490811187a2d
    licence: MIT
    note: IndirectPaletteContainer.set and convertToDirect. Look the id up in the palette; if new, append it and, if its index needs more bits, re-pack at the new width, or past maxBits copy every block's global id into a direct container.
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/PaletteContainer.js
    lines:
      - 155
      - 183
    sha256: 09062de0f2186ff486c6df5d724b35009fcbeb9a0ca709a5f65d1f98e13fcdcc
    licence: MIT
    note: SingleValueContainer. A section of one block type stores just that id (0 bits per block, palette of one); setting a different id builds an indirect container with palette [old, new] and the block at index 1.
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/BitArrayNoSpan.js
    lines:
      - 12
      - 20
    sha256: 1a8208d3381b23d1e84448ae8041a8619faf1312e74b5d26cea0157a414c5762
    licence: MIT
    note: Layout. floor(64 / bits) values per 64-bit word, ceil(capacity / values per word) words, kept as pairs of 32-bit integers, and a mask of the low bits.
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/BitArrayNoSpan.js
    lines:
      - 92
      - 112
    sha256: 41b86aeb24d1d220a224a7b44222fe35e1a08ab5352b9a60c52298e8be1f5dba
    licence: MIT
    note: get. Word = index / values per word, bit offset = remainder x bits; read from the high or low 32-bit half, joining the halves when a value crosses the middle of the word, then mask.
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/BitArrayNoSpan.js
    lines:
      - 155
      - 174
    sha256: 7aef56c9329ed69780bee72a6381f4ae8d77652d83becd629469c2cf97e14dea
    licence: MIT
    note: resizeTo. Build a new array at the new width and copy every value across, refusing values that do not fit.
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/constants.js
    lines:
      - 19
      - 28
    sha256: 485c213934091fd03057b81694cd2d71a668da9b5a19b7cea1396374639e9ca9
    licence: MIT
    note: Limits. A section palette uses 4 to 8 bits per block; above 8 the section switches to the global palette (16 bits here, with a comment that this should not be hard-coded).
  - kind: code
    repo: PrismarineJS/prismarine-chunk
    commit: 7fe2d54b9875afed71620f0197bf1751d41c76c7
    path: src/pc/common/neededBits.js
    lines:
      - 6
      - 8
    sha256: d43a1de3f115878e93f62fbffeaaadbfa6c087bd2d27499e52477a11141a2dc1
    licence: MIT
    note: neededBits. Bits to hold a value, 32 minus the count of leading zero bits.
  - kind: doc
    title: Minecraft Wiki, Java Edition protocol, Chunk format (paletted containers)
    url: https://minecraft.wiki/w/Java_Edition_protocol/Chunk_format
related:
  - voxels.binary-greedy-meshing
  - voxels.sparse-brick-map
  - voxels.sparse-voxel-dag
  - voxels.morton-codes
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-14
---

## Inputs and assumptions

A voxel world split into sections of 16 x 16 x 16 = 4096 blocks, as in Minecraft's chunk format. Each block has a global id (one per block type and state). Most sections use only a handful of types: all air, or stone with some ores, or grass, dirt and water. Blocks are stored in a fixed order; the wiki gives x fastest, then z, then y.

## Reference mechanism

The Minecraft Wiki's chunk format page describes three forms of a paletted container. Single valued: the whole section is one id and no per-block data is stored. Indirect: a local palette lists the ids used, and each block stores an index into it. Direct: each block stores its global id. Entries are packed into 64-bit integers with the first entry in the lowest bits; since Minecraft 1.16 an entry may not cross into the next integer, so leftover high bits are padding. The number of entries per integer is floor(64 / bits) and the number of integers is ceil(entries / entries per integer); the page warns that entries times bits divided by 64 is the wrong count because of the padding.

prismarine-chunk implements these in `PaletteContainer.js`. `SingleValueContainer` holds one id; setting a block to a different id returns a new indirect container with palette [old id, new id], every entry 0 except the changed block, which is 1. `IndirectPaletteContainer.set` looks the id up in the palette. If it is new, the id is appended and `neededBits` (32 minus leading zeros) of its index is compared with the current width; a wider index re-packs the data with `resizeTo` if the width is still at most `maxBits`, and otherwise `convertToDirect` copies every block's global id into a direct container. The limits in `constants.js` are 4 to 8 bits per block for the local palette, with 16 bits listed for the global palette and a note that it should not be hard-coded; the chunk column code computes the direct width from the highest block state id of the game version. `BitArrayNoSpan` stores floor(64 / bits) values per 64-bit word as pairs of 32-bit integers and reads a value from its word and bit offset, joining the two halves when a value crosses the middle of the word.

## Data contract

Per section: mode (single, indirect or direct); for single, one id; for indirect, a palette array of global ids and a packed array of indices with its bit width (4 to 8 in prismarine-chunk); for direct, a packed array of global ids at the game's id width. Reading a block: index from its x, y, z; word = index / entries per word; offset = remainder x bits; mask; palette lookup when indirect. Writing may change the mode or width and so replace the container.

## Implementation sequence

1. New sections start as single valued (usually air).
2. On the first different block, switch to indirect with a two-entry palette and the minimum width.
3. On each write, find or append the id in the palette (a hash map from id to index helps for large palettes).
4. If the new index needs more bits, re-pack all 4096 entries at the wider width.
5. Past the maximum local width, convert to direct global ids.
6. Read with word index, bit offset and mask; look up the palette when indirect.
7. When saving or sending, rebuild a compact palette if blocks were removed (see pitfalls).

## Pitfalls and failure modes

The palette only grows in this code: types that are no longer in the section keep their slot, so a section can stay wider than it needs until it is rebuilt. Re-packing touches all 4096 entries, so a burst of new types costs several full copies. Computing the array size as entries x bits / 64 is wrong for the no-straddle layout (the wiki warns about this); older formats before 1.16 did let values straddle words and need a different reader. JavaScript bit operations are 32-bit, which is why the code stores each 64-bit word as two halves. A container that changes mode returns a new object, so callers must keep the returned value.

## Performance notes

At 4 bits per block, one section is 256 words, 2048 bytes, against 8192 bytes for 16-bit ids; a single-valued section stores no per-block data. A read is a divide, a shift, a mask and a palette lookup. Changing width or mode costs one pass over the section. No timings were taken for this card.

## Test vectors

From a JavaScript port of prismarine-chunk's rules (direct width 15 bits), run on 14 Dec 2026, one 4096-block section. 1 type: single, 0 words. 2 to 16 types: indirect, 4 bits, 256 words. 17 to 32 types: 5 bits, 342 words (12 entries per word, 4 bits unused). 33 types: 6 bits, 410 words. 256 types: 8 bits, 512 words. 257 types: direct, 15 bits, 1024 words. neededBits of 0, 1, 2, 15, 16, 255 and 256 is 0, 1, 2, 4, 5, 8 and 9. With 5 bits, entry 13 lives in word 1 at bit offset 5.

## Alternatives

Flat arrays of 8- or 16-bit ids (simple, larger). Run-length encoding along one axis (good for layered terrain, slower random access). Sparse brick maps and sparse voxel DAGs, which also merge identical regions across chunks (see those cards). General-purpose compression of the packed data for storage on disk.
