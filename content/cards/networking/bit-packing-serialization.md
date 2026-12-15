---
id: networking.bit-packing-serialization
title: Bit-packed packet serialization
summary: Write each packet field in only the bits its known range needs, packed back to back through a 64-bit scratch word, and read with the same code so every value is range-checked and bad packets are dropped.
domain: networking
tags:
  - serialization
  - bit-packing
  - bandwidth
  - quantisation
  - packet-validation
status: draft
diagram:
  file: bit-packing-serialization.svg
  alt: "Left top, a packet of four fields drawn as a strip of bits: a 1-bit boolean, a weapon index from 0 to 15 in 4 bits, health from 0 to 100 in 7 bits, and an x position from -10 to 10 at 0.01 resolution in 11 bits, 23 bits in all, compared with 10 bytes (80 bits) for the same fields stored as a byte, a byte, a 32-bit int and a 32-bit float. Left bottom, the 64-bit scratch word filling up and flushing a 32-bit word to the buffer. Below, bits_required(min, max) is the bit length of max - min. Right, the steps of the serialize library."
demo:
  id: bitpack
  animated: true
references:
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 223
      - 230
    sha256: f1424bbc233b223721625224e8c78a81dcafb17def9af906b626198485a06131
    licence: BSD-3-Clause
    note: bits_required - the bits needed for an integer in [min, max] is the bit length of max - min, and zero when the range is a single value.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 402
      - 422
    sha256: d26f3cce0f82f05569505ab5c31f165c99eafd34e2ca1055950f1394d40a12c6
    licence: BSD-3-Clause
    note: BitWriter::WriteBits - shift the value into a 64-bit scratch above the bits already there, and store the low 32 bits as a word once 32 or more are waiting.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 500
      - 511
    sha256: 8124ebb924842af6532662771215db6508006c2a783b758c1e128ff5b0722eb8
    licence: BSD-3-Clause
    note: FlushBits - store the last partly filled word, which is lost if the writer forgets to call it.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 658
      - 685
    sha256: b75cc7858a3b1c027b662d6d56da35d172d423ab54112cba5c5b74840a8564d7
    licence: BSD-3-Clause
    note: BitReader::ReadBits - refill the scratch a word at a time when it holds fewer bits than asked for, then mask off and shift out the requested bits.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 902
      - 910
    sha256: 7644fd68c108ea035bd7162a647dd77cb132103459733a692f0f37d71fefcd1e
    licence: BSD-3-Clause
    note: WriteStream::SerializeInteger - subtract min and write the offset in bits_required(min, max) bits.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 1055
      - 1063
    sha256: 0c4852c7413510ff00e83c26d84c34eb26a60b04a2111f0bf9e2aaf375e80186
    licence: BSD-3-Clause
    note: ReadStream::SerializeInteger - refuse to read past the end of the packet, then add min back.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 1296
      - 1320
    sha256: f2d65f2862a34db43d8c3f5f6476dd351dfca8b79baed10598856094602f7d3c
    licence: BSD-3-Clause
    note: serialize_int - one macro for reading and writing; on read, a value outside [min, max] makes the serialize function return false.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 1434
      - 1464
    sha256: 12eb2a53abed0382e23534f9d2ff75543b0864807de51a1952e86def1150a3f6
    licence: BSD-3-Clause
    note: Compressed float - map [min, max] at a chosen resolution onto integers 0 to ceil((max - min) / res), clamp and round on write, scale back on read.
  - kind: code
    repo: mas-bandwidth/serialize
    commit: 584fd93c109f2bbbc54ca5192b4580c237d8df15
    path: serialize.h
    lines:
      - 1654
      - 1766
    sha256: 140c46659a5ad7d1a3c825382ed4ce43563ff4e97076f1fd9dd9870d87780ddd
    licence: BSD-3-Clause
    note: serialize_int_relative - encode a rising value as the difference from the previous one, with one flag bit per size tier so small steps cost 1 to 8 bits and only large jumps pay for 32.
  - kind: doc
    title: Glenn Fiedler, Reading and Writing Packets
    url: https://gafferongames.com/post/reading_and_writing_packets/
  - kind: doc
    title: Glenn Fiedler, Serialization Strategies
    url: https://gafferongames.com/post/serialization_strategies/
related:
  - networking.snapshot-interpolation
  - networking.state-replication
  - networking.reliable-udp
  - rendering.octahedral-normal-encoding
  - voxels.palette-compression
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A multiplayer game sends many small packets (inputs, snapshots, events) over UDP every tick, and bandwidth per player is limited. Most fields have a known range: a weapon index from 0 to 15, a health value from 0 to 100, a position inside the level bounds that only needs centimetre accuracy. Writing each field as a whole byte or a 32-bit value wastes most of the bits. Packets also arrive from the internet, so a reader must assume any packet could be malformed or hostile.

## Reference mechanism

Glenn Fiedler's articles Reading and Writing Packets and Serialization Strategies describe the approach, and his serialize library, published by Más Bandwidth, implements it. The card cites the library as it stood in November 2024; later versions of the same file grew much larger.

The bit writer holds a 64-bit scratch value and a count of bits in it. Writing a value of n bits shifts it left by the current count and ORs it in, so fields sit back to back with no padding. As soon as 32 or more bits are waiting, the low 32 are stored to the buffer as one word (converted to a fixed byte order) and shifted out. A final flush stores the last partial word. The bit reader mirrors this: when its scratch holds fewer bits than requested it loads the next word above the bits it still has, then masks off the low n bits and shifts them out. Working in whole words keeps the inner loop to a few shifts and masks.

On top of that sit typed helpers. An integer with a range [min, max] is written as value - min in bits_required(min, max) bits, which is the bit length of max - min: 7 bits for 0 to 100, 5 bits for -10 to 10, and nothing at all when min equals max. A float with a range and a resolution is quantised: the range is divided into ceil((max - min) / resolution) steps, the value is clamped, scaled and rounded to the nearest step, and the step number is written; the reader scales it back. A value that always increases, such as a sequence number or an entity index in a sorted list, is written relative to the previous one: a 1-bit flag says the step is exactly 1, otherwise further flags select the smallest tier that fits (2 to 6, 7 to 23, 24 to 280, 281 to 4377, 4378 to 69914), and only a bigger jump pays for a full 32 bits.

The key design choice is the unified serialize function. Each packet type has one templated serialize method written with macros such as serialize_int. Instantiated with a write stream it packs; with a read stream it unpacks; with a measure stream it counts bits. Because read and write are the same code, they cannot drift apart. On read, every macro checks that the read would not run past the end of the packet and that the value lies inside its range, and returns false otherwise, so the whole packet is dropped at the first bad field instead of crashing the game or indexing out of bounds.

## Data contract

Writer: buffer (a multiple of 4 bytes), scratch (64 bits), scratchBits, wordIndex, bitsWritten. WriteBits(value, n) for n from 1 to 32 with value below 2^n; WriteAlign pads with zeros to a byte boundary; FlushBits at the end. Reader: buffer, byte count, scratch, scratchBits, wordIndex, bitsRead; WouldReadPastEnd(n) before ReadBits(n). Packet: one serialize(stream) method using serialize_bool, serialize_int(min, max), serialize_bits(n), serialize_compressed_float(min, max, res), serialize_int_relative(previous, current), each returning false from the method on failure.

## Implementation sequence

1. Write the bit writer with a 64-bit scratch, word stores in a fixed byte order, and a flush.
2. Write the bit reader that refills by words and checks remaining bits before every read.
3. Add bits_required(min, max) and ranged integer read and write that subtract and add min.
4. Add quantised floats with explicit range and resolution, and booleans as 1 bit.
5. Add relative encoding for increasing values with tiered flags.
6. Write each packet's fields once in a templated serialize function used for read, write and measure.
7. On read, treat any false as a corrupt packet: drop it and count it, never act on partial data.
8. Put a checksum or protocol id in the packet header so foreign packets are rejected before parsing.

## Pitfalls and failure modes

Forgetting the final flush silently drops the last word. A value outside its declared range is only caught by debug asserts on write in this library; in a release build WriteBits does not mask the value, so its extra high bits are ORed into the positions of the fields that follow and corrupt them. Clamp before writing. A compressed float cannot represent values outside its range (they are clamped) and is exact only to the resolution; 3.14159 in -10 to 10 at 0.01 comes back as 3.14. The tiers of the relative encoding hold one more value than a power of two (24 to 280 is 257 values), so the tiers that look like 8, 12 and 16 bits actually spend 9, 13 and 17 bits plus their flags. Changing a range on one side only breaks every packet; version the protocol. Bit-packed data is not byte aligned, so blobs such as strings should be aligned first and copied as bytes. Bit packing does not remove redundancy between packets; sending only what changed since an acknowledged snapshot is a separate step that works alongside it.

## Performance notes

Each field costs a few shifts, ORs and a predictable branch; word-sized stores make writing much faster than per-bit loops. The gains are in size, and they depend entirely on how tight the declared ranges and resolutions are; a measure stream gives the exact bit count of a packet before it is written. No timings or size measurements were taken for this card.

## Test vectors

Computed on 15 Dec 2026 from the cited formulas. bits_required(0, 100) = 7; bits_required(-10, 10) = 5; bits_required(0, 1) = 1; bits_required(0, 255) = 8; bits_required(0, 256) = 9. A compressed float with min -10, max 10, resolution 0.01 has 2000 steps and needs 11 bits; 3.14159 is written as step 1314 and read back as 3.14. Relative encoding costs: a step of 1 takes 1 bit, 2 to 6 take 5 bits, 7 to 23 take 8, 24 to 280 take 13, 281 to 4377 take 18, 4378 to 69914 take 23, and anything larger 38.

## Alternatives

Byte-aligned formats with variable-length integers (Protocol Buffers, varints), simpler to debug and good enough for most turn-based or low-rate games. General compression (for example a static Huffman or range coder over the packet), which can beat hand-picked ranges but costs more CPU. Delta compression against the last acknowledged snapshot, usually combined with bit packing. Schema-driven code generators that emit both sides from one description.
