---
id: engine.hashed-string-ids
title: Hashed string IDs
summary: Let code use readable names such as "gui/background" while the engine stores and compares small integers, by hashing each name with FNV-1a at compile time where possible, and fixing the rare collision by renaming.
domain: engine
tags:
  - string-hashing
  - fnv-1a
  - identifiers
  - compile-time
  - asset-ids
status: draft
diagram:
  file: hashed-string-ids.svg
  alt: "Left, the word gui/background hashed with 32-bit FNV-1a, shown as a column of steps: the hash starts at the offset basis 0x811c9dc5, and for each character it is XORed with the character's byte and multiplied by the FNV prime 16777619, keeping the low 32 bits; the final value is 0xb09128a5. Below, two known collisions: costarring and liquid both give 0x5e4daa9d. A small curve shows the chance of any collision rising with the number of distinct names: 1 percent near 10,000 names and 50 percent near 77,000 for 32 bits. Right, the steps EnTT follows."
demo:
  id: fnvhash
  animated: true
references:
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/core/hashed_string.hpp
    lines:
      - 17
      - 25
    sha256: 29d5ee7d1bf597ef100a95e0f630bcdac038c82c25f01be3043223341f03f078
    licence: MIT
    note: FNV-1a parameters - 32-bit offset basis 2166136261 and prime 16777619; 64-bit offset basis 14695981039346656037 and prime 1099511628211, picked by the size of the id type.
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/core/hashed_string.hpp
    lines:
      - 118
      - 125
    sha256: e6fd9218de2f8b6b850b1aaa25906f6afb9d2025f736a074eca416862594d3dd
    licence: MIT
    note: The hash loop - for each character, XOR the hash with the character value, then multiply by the prime (unsigned wrap-around keeps the low bits); the constructor is constexpr so it can run at compile time.
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/core/hashed_string.hpp
    lines:
      - 203
      - 205
    sha256: d6097e6e81d4cf8d7519316db3d9d9fc3a41a4382a9b52d2d6a3afe35546b8c1
    licence: MIT
    note: Equality compares only the numeric hash values, not the characters.
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/core/hashed_string.hpp
    lines:
      - 243
      - 245
    sha256: 5218dd71937a918a2c178890242c3a45a5f5053414d9933a8ec4d9d0614215dc
    licence: MIT
    note: The _hs user-defined literal is consteval, so a name written with the _hs suffix is always hashed at compile time.
  - kind: code
    repo: skypjack/entt
    commit: 1dcd7aab6548786f7672ff578639188bd2f0d837
    path: src/entt/config/config.h
    lines:
      - 40
      - 43
    sha256: b54512e83f30d8be3c18690baf31d63e6c053a28f541f7a400dc80d2db042b6f
    licence: MIT
    note: The id type defaults to a 32-bit unsigned integer and can be overridden with ENTT_ID_TYPE (for example to 64 bits).
  - kind: doc
    title: EnTT documentation, core.md (hashed strings and conflicts)
    url: https://github.com/skypjack/entt/blob/1dcd7aab6548786f7672ff578639188bd2f0d837/docs/md/core.md
  - kind: doc
    title: Fowler, Noll, Vo, Eastlake and Hansen, The FNV Non-Cryptographic Hash Algorithm (IETF Internet-Draft draft-eastlake-fnv)
    url: https://datatracker.ietf.org/doc/html/draft-eastlake-fnv
related:
  - engine.generational-slot-map
  - engine.save-load-serialization
  - engine.hot-reload
  - networking.bit-packing-serialization
  - ecs.archetype-storage
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Engines name lots of things: assets ("gui/background"), events, animation parameters, shader inputs, component types. Comparing and storing those names as text is slow and wasteful: every comparison walks characters, and every table keyed by name stores and hashes strings. A hashed string ID replaces the name with a fixed-size number computed from it by a hash function. Code still reads the name, but at run time only the number exists, so comparisons are one integer compare and lookups use integer keys. Inputs: the name as bytes or characters, and the width of the ID (32 or 64 bits). The main assumption is that the set of names is controlled by the project, so if two names ever hash to the same number someone can rename one.

## Reference mechanism

EnTT's hashed string uses FNV-1a, a very small non-cryptographic hash described in the IETF draft by its authors. The hash starts from a fixed "offset basis"; for each character it is XORed with the character's value and then multiplied by a fixed prime, letting the multiplication wrap around so only the low 32 (or 64) bits are kept. EnTT picks the 32-bit or 64-bit constants to match its id type, which is 32 bits unless the project overrides it.

The constructor that hashes a string literal is evaluated at compile time where possible, and the "name"_hs literal is required to be, so writing "gui/background"_hs in code leaves only the number 0xb09128a5 in the program. A hashed string keeps a pointer to the original text (it does not copy it) and its length, which is handy for debugging, but equality and ordering compare only the numbers. A static helper hashes run-time strings too; EnTT's documentation warns that doing that in tight loops costs a real hash each time.

On collisions, the documentation is blunt: by the pigeonhole principle they can happen, and the practical fix is to choose a slightly different name. How likely that is follows the birthday problem: with n distinct names and a b-bit hash the chance of at least one collision is about 1 - exp(-n(n-1) / 2^(b+1)). For 32 bits that is about 1% at 10,000 names and 50% at about 77,000; for 64 bits it is negligible for any realistic name count.

## Data contract

ID: unsigned 32-bit (default) or 64-bit integer. Hashed string object: the ID, a pointer to the original characters (not owned), and the length. Equality and ordering: by ID only. Optional debug table from ID to name, built at load time, to detect collisions and print readable names.

## Implementation sequence

1. Pick the width (32 bits for compact keys, 64 bits for large name sets).
2. hash = offset basis; for each byte: hash = (hash XOR byte) * prime, wrapping to the width.
3. Make the function usable at compile time (constexpr in C++, const fn in Rust, a build step elsewhere).
4. Use IDs as keys for assets, events, parameters and type registries.
5. In debug builds, record every name per ID and fail loudly if two different names share one.
6. Keep the hash and its constants fixed once IDs are written to save files or network messages.

## Pitfalls and failure modes

A collision silently merges two things (two assets, two events) unless something checks for it; keep a debug registry. Changing the hash function, its constants, the width, or the text encoding (UTF-8 versus wide characters) changes every ID and breaks saved data and network protocols. Hashing at run time in a hot loop throws away the benefit. Case and path differences ("GUI/Background" versus "gui/background", backslashes) give different IDs; normalise names before hashing. FNV-1a is not secure: never use it where an attacker can choose names to force collisions, for example in server-side tables keyed by user input. Because the object only points at the original text, a hashed string built from a temporary string must not be used to read the name after that string is gone.

## Performance notes

Hashing is one XOR and one multiply per byte; at compile time it costs nothing at run time. Comparisons and hash-map lookups become integer operations. No timings were taken for this card.

## Test vectors

32-bit FNV-1a computed with a JavaScript port of the cited loop on 15 Dec 2026 (UTF-8 bytes): empty string 0x811c9dc5 (the offset basis); "a" 0xe40c292c; "foobar" 0xbf9cf968; "gui/background" 0xb09128a5. Collisions: "costarring" and "liquid" both 0x5e4daa9d; "declinate" and "macallums" both 0xe20e47d2. The same pairs differ in 64 bits ("costarring" 0x1dbb630053f9c35d, "liquid" 0x291a7a4279087abd). 64-bit "a" is 0xaf63dc4c8601ec8c. Birthday estimate for 32 bits: 1,000 names 0.01%, 10,000 names 1.16%, 77,163 names 50%, 100,000 names 68.8%.

## Alternatives

String interning: store each distinct string once in a table and use its index, which never collides but needs a run-time table and gives IDs that depend on load order. Enums or generated constants from a names file. Other fast hashes (xxHash, MurmurHash, CRC32) with better mixing for long strings. Hashing at build time into an asset manifest. 64-bit FNV-1a when the name set is large.
