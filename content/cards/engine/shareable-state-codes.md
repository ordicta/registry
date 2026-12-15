---
id: engine.shareable-state-codes
title: Share a game state as a strict, readable, versioned code
summary: Encode a camera, place or setup as a short key=value string that survives chat, URLs and hand edits, and decode it with a validator that rejects anything malformed, partial or out of range instead of repairing it.
domain: engine
tags:
  - share-links
  - serialization
  - validation
  - url
  - state
  - privacy
status: draft
diagram:
  file: shareable-state-codes.svg
  alt: "Left, a share code drawn as chips: prefix, version, place, camera, weather and view. Below it, five gates the decoder applies in order: prefix and length of at most 512, key=value token shape with no repeated key, version, plain decimal and range for every number, and all-or-nothing groups. Each gate has an arrow to the side for reject, and the last gate leads to a complete state. A note says out-of-range values are rejected, never clamped. Right, the tailfin steps for encoding a whitelist and decoding strictly."
references:
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flight-code.ts
    lines:
      - 19
      - 31
    sha256: 13ff3264b28ecacdb1aedfba3e2c66b82db1a84e1aa2c1e6d419638b6356d4de
    licence: MIT
    note: "Code limits: a 512-character maximum, a tf: prefix, version 1, semicolon separators, a key=value pattern with a safe value alphabet and a plain-decimal pattern."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flight-code.ts
    lines:
      - 33
      - 71
    sha256: d35aeacd95ffdc81d89b5a49fb3883c534eb62660db833baa6be1d814faec708
    licence: MIT
    note: "frameFields and publicFields: only framing data is written, each field with fixed rounding, angles wrapped, subject data only for the two camera modes that use it."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flight-code.ts
    lines:
      - 73
      - 80
    sha256: fdf1b34808a9a7b4b1640a0a3a10797cf030ebfd9b561a0147eb1fef73a815f9
    licence: MIT
    note: "flightCode: version first, then the whitelisted fields, joined as key=value."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flight-code.ts
    lines:
      - 82
      - 87
    sha256: 16dcbebaf835522f2dfa1fad4a23eee85dc0144523afdb6a2e2a911160584301
    licence: MIT
    note: "scalar(): a value must match the decimal pattern and lie inside its range, otherwise it is absent; nothing is clamped."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flight-code.ts
    lines:
      - 178
      - 207
    sha256: a8d996f27d68a9c27937ac0461bfacf572ab3b8bd4fb743ca5d88fe7865c275a
    licence: MIT
    note: "decodeFlightCode: reject on bad prefix, length, token shape, duplicate key or version; a landmark cannot mix with coordinates; an incomplete view is rejected instead of becoming a plain place."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flyby-link.ts
    lines:
      - 7
      - 15
    sha256: 401677f98104f31df6f88b2f2033b1df4c5ce3f49d0be913872f8e7a59088a1c
    licence: MIT
    note: "flybyLink: the code goes in one query parameter, with credentials and the fragment stripped."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: src/navigation/flyby-link.ts
    lines:
      - 32
      - 61
    sha256: 58393bc232b5b1a9a8c270340af0fb46171604e73b7d521f6ae201255f5351ba
    licence: MIT
    note: "sharedFlyby distinguishes absent (undefined) from invalid (null), and parseFlyby treats a pasted address as data: it is parsed, never visited."
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/flyby.test.ts
    lines:
      - 112
      - 130
    sha256: b9665b131dde6f888098685d6cf64c7c5ce3ce7a239daaf755a979fadf7cc3c6
    licence: MIT
    note: Test that the exact code string is produced and that private fields such as names, images and identity are not written.
  - kind: code
    repo: felixpy/tailfin
    commit: 522c6550e0181cd64bef41434d4a724f6037a105
    path: tests/flyby.test.ts
    lines:
      - 294
      - 300
    sha256: 64c9c23e9aa8fddfd44d943d5ff4646224122f4842389995c4e41e2423151722
    licence: MIT
    note: Test that reordered fields with unknown options decode to the same view and re-encode to the canonical code.
  - kind: doc
    title: "tailfin: what travels in a flight code"
    url: https://github.com/felixpy/tailfin/blob/522c6550e0181cd64bef41434d4a724f6037a105/docs/sharing.md
related:
  - engine.save-load-serialization
  - tooling.camera-capture-hooks
  - networking.state-replication
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: tailfin-research-2026-12-14
updated: 2026-12-14
leave_alone:
  - "Private or internal state. A code carries only fixed public fields."
  - "The full save format. Share codes are a separate, short format that does not replace saves."
---

## Inputs and assumptions

A game state small enough to rebuild a view from (position, heading, camera, weather, time of day, selected vehicle), a list of the fields that are safe to publish, the valid range for each number, and a place to carry the string: a link query parameter, the system share sheet, or the clipboard. Tailfin carries a flight position, aircraft, camera mode and orbit, weather, cloud cover and sun angles. It leaves out photos, painted names and handles, and progress.

## Reference mechanism

The encoder is a whitelist. It does not serialise the whole state; it builds an object from a fixed list of public fields, rounds each to a set number of decimals, wraps angles into range, writes the version first and joins the rest as key=value pairs with semicolons. The prefix and the version make the code recognisable and replaceable. The alphabet is letters, digits, dots, dashes, underscores and commas, so the code never needs escaping inside a link and survives being pasted into a chat. The decoder is the opposite: it is a validator that either returns a complete, valid state or nothing. It checks the prefix, a maximum length of 512 characters, that every token matches the key=value pattern and that no key repeats. It then requires version 1. Every number must match a plain-decimal pattern with a bounded count of digits and must lie inside its own range; a value outside the range is rejected rather than clamped, because clamping would silently turn a typo into a different place. Fields come in all-or-nothing groups. A named landmark cannot be combined with coordinates, and a view that has some but not all of its camera, weather and sun fields is rejected instead of being demoted to a bare place. Unknown keys are ignored, so older builds can read newer codes, and a re-share writes only the fields it knows. When the code arrives in a link, a missing parameter is reported separately from an invalid one, so a normal launch stays quiet but a broken link can warn. A pasted link is parsed locally and never fetched.

## Data contract

encode(state) -> string: 'tf:' + 'version=1;' + fixed-order public fields, at most 512 characters, alphabet [A-Za-z0-9._-] plus commas between list items inside a value. decode(string) -> state | undefined, where undefined means rejected. fromLink(url) -> state | null | undefined: undefined when there is no code, null when there is one and it is invalid or duplicated. decode(encode(s)) equals s up to the stated rounding, and encode(decode(c)) is the canonical form of c.

## Implementation sequence

1. List the fields that are safe to publish and leave everything else out by construction.
2. Give each field a range, a number of decimals and a type; use words from a closed list for choices.
3. Write a fixed order, a prefix and a version into the format from the first release.
4. Choose an alphabet that needs no escaping in the places the code will travel.
5. In the decoder check prefix, length, token shape, duplicate keys and version before looking at values.
6. Validate every number with a pattern and a range, and reject, never clamp.
7. Group fields so that a partial group makes the whole code invalid.
8. Ignore unknown keys, and write only known keys when re-sharing.
9. Keep absent and invalid distinct at the link layer, and treat pasted text as data only.

## Pitfalls and failure modes

Serialising the full state leaks private data and ties the format to internals. Clamping out-of-range values hides mistakes. Accepting a partial group produces a state that looks valid but is a different scene from the one shared. Putting the code in the URL fragment or in free text with separators that chat apps rewrite breaks it; a restricted alphabet and a hashtag kept outside the code avoid both. Links can end up in browser history and server logs, so the format should never contain anything private, and the share dialog should warn about precise coordinates. Without a version, the first change to the format breaks every old link. Repeated keys are an easy way to smuggle a second value past a validator that only reads the first.

## Performance notes

Encoding and decoding are a few hundred bytes of string work; there is nothing to tune. No timings were measured for this card.

## Test vectors

From tailfin's tests, the canonical code for one view is: tf:version=1;lat=68.10643;lon=13.24512;alt=6100;hdg=199.98;aircraft=a350-1000;shot=7;weather=golden-cumulus;cloud=0.73;sunEl=-2.5;sunAz=245;yaw=0.217;pitch=-0.29;zoom=0.65;targetX=-3842.2;targetZ=5029;fov=24.735;elev=120.6. The same code with its fields reversed and two unknown keys added decodes to the same view and re-encodes to the canonical string. Rejected by the cited rules and the tests near line 255: lat=91 with lon=181, an unknown landmark id, a view code with a landmark appended, and (by the duplicate-key rule) a code that repeats lat. In this card's own ten-case run of a reduced port of the rules (seed 2): the canonical code and a reordered copy with an unknown key are accepted; eight malformed variants are each rejected by exactly one named rule.

## Alternatives

JSON in a query parameter, usually base64, can hold anything but is unreadable and hard to validate field by field. A short random id that points at a server-side record keeps links tiny but needs storage, expiry and moderation. Binary packing with a checksum is compact and tamper-evident, and suits codes that must fit a QR code, at the cost of human readability. Signed tokens add authenticity when the state must not be forged.

## Credits

Technique found in tailfin (https://github.com/felixpy/tailfin), a WebGPU flight simulator by Felix Yang, MIT licence, read at the pinned commit above. This card is the registry's own description of that code and cites it by file and line range; no code or prose is copied. Tailfin's licence covers its code only. The map, elevation, night-lights and sound data it loads keep their own terms (see its docs/third-party.md), and nothing here grants rights to them.
