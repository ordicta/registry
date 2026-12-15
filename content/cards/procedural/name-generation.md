---
id: procedural.name-generation
title: Name generation with Markov chains and grammars
summary: "Make names that sound like they belong: walk a chain of letter groups learned from real names of one culture, reject results that sound out of place, and assemble longer phrases from recursive grammar rules."
domain: procedural
tags:
  - names
  - text
  - markov-chain
  - grammar
  - worldbuilding
  - discovered-via-blueprintbin
status: draft
diagram:
  file: name-generation.svg
  alt: 'Outline of Name generation with Markov chains and grammars. Left: the 6 steps of the implementation sequence in order, from "Clean the corpus (lower case, strip punctuation) and split each name into parts (letters or syllables)" to "For titles and descriptions, expand a grammar whose leaves call the name generator". Right: the 2 implementations the card compares: Fantasy Map Generator corpora (Azgaar/Fantasy-Map-Generator), Tracery grammars (galaxykate/tracery). Bottom: the main cost note.'
references:
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/corpora.ts
    lines:
      - 16
      - 39
    sha256: 168820994b701963e38a973bfcc5bf9524b649b0e4f13393da7c05f2e66cdf31
    licence: NOASSERTION
    note: chainOf in corpora.ts
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/corpora.ts
    lines:
      - 43
      - 83
    sha256: 0dfe407b1a52514c2f1e765ad56b6f628c988057d8b6fd72cfe8671ad0f7fff0
    licence: NOASSERTION
    note: strangeness in corpora.ts
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/corpora.ts
    lines:
      - 85
      - 126
    sha256: 0f8c44ba5cd79889ed1bede70506a28875fbe54e2ae5724b4238ca28be476ead
    licence: NOASSERTION
    note: walkChain in corpora.ts
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/corpora.ts
    lines:
      - 129
      - 166
    sha256: 3f32998ff47adb682b05bbd85ad5176a770673c991f7b049d21680dc202525c5
    licence: NOASSERTION
    note: mineEndings in corpora.ts
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/corpora.ts
    lines:
      - 169
      - 219
    sha256: 8dc3d8a44c786371a3113777cf70ca9b316af1b4ff7208fd92878c582c1c6506
    licence: NOASSERTION
    note: syllables in corpora.ts
  - kind: code
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    path: src/model/society/names/names-generator.ts
    lines:
      - 69
      - 115
    sha256: c3c8452aa97fb1cbff571c7e6e14a9e81614541800d62958352205d19cde7f79
    licence: NOASSERTION
    note: getWord in names-generator.ts
implementations:
  - id: azgaar-fantasy-map-generator
    variant: Fantasy Map Generator corpora
    repo: Azgaar/Fantasy-Map-Generator
    commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
    tech: TypeScript
    licence: NOASSERTION
    summary: Azgaar's map generator builds a Markov chain per culture's name list, walks it to a target length, redraws words that sound unlike their corpus, and trims endings so a cut name closes the way names in that list do.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/corpora.ts
        lines:
          - 16
          - 39
        sha256: 168820994b701963e38a973bfcc5bf9524b649b0e4f13393da7c05f2e66cdf31
        licence: NOASSERTION
        note: chainOf in corpora.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/corpora.ts
        lines:
          - 43
          - 83
        sha256: 0dfe407b1a52514c2f1e765ad56b6f628c988057d8b6fd72cfe8671ad0f7fff0
        licence: NOASSERTION
        note: strangeness in corpora.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/corpora.ts
        lines:
          - 85
          - 126
        sha256: 0f8c44ba5cd79889ed1bede70506a28875fbe54e2ae5724b4238ca28be476ead
        licence: NOASSERTION
        note: walkChain in corpora.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/corpora.ts
        lines:
          - 129
          - 166
        sha256: 3f32998ff47adb682b05bbd85ad5176a770673c991f7b049d21680dc202525c5
        licence: NOASSERTION
        note: mineEndings in corpora.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/corpora.ts
        lines:
          - 169
          - 219
        sha256: 8dc3d8a44c786371a3113777cf70ca9b316af1b4ff7208fd92878c582c1c6506
        licence: NOASSERTION
        note: syllables in corpora.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/names-generator.ts
        lines:
          - 11
          - 16
        sha256: 90fdc60b3b03ffacbf9879df888f9a42f989587129abb24d500b3c9d8f09a574
        licence: NOASSERTION
        note: WORD_TRIES in names-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/names-generator.ts
        lines:
          - 69
          - 115
        sha256: c3c8452aa97fb1cbff571c7e6e14a9e81614541800d62958352205d19cde7f79
        licence: NOASSERTION
        note: getWord in names-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/lexicon.ts
        lines:
          - 47
          - 88
        sha256: 768df7c4815e799bcd1d74d0a5c94b70ebb3c7c5624d3135e4dee4510b5151b3
        licence: NOASSERTION
        note: formsOf in lexicon.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/lexicon.ts
        lines:
          - 113
          - 130
        sha256: a149cf16a6fcc77ee0eb43c3241cc16a56b24f6cfe70e9b213ce5442e8684589
        licence: NOASSERTION
        note: templatesOf in lexicon.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/lexicon.ts
        lines:
          - 165
          - 208
        sha256: 9a482fc5f941a7c77e4a43402cdc4d8dc9032c0d9fe028b4f6fe0ca622a854f9
        licence: NOASSERTION
        note: coin in lexicon.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 15
          - 22
        sha256: 8d491bcf002ceaf51ba8aaffaf9413e0a707ca16cd7da1587b9a3bb8388f8996
        licence: NOASSERTION
        note: CLIPPED in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 114
          - 132
        sha256: f6b0bc970a578c8ce44a82a2fb1d335788e7c4cdee46f85d12d202d5483ee64a
        licence: NOASSERTION
        note: compose in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 150
          - 203
        sha256: 21139d97b82e5e73de6e544ba36cc35bec59a7e115cbfd34a0dbc133089f86ba
        licence: NOASSERTION
        note: isStub in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 205
          - 260
        sha256: b8c3466c8d463e433b9984bd5ac6c6701ad31e31abe9284f64476df2f3d8853b
        licence: NOASSERTION
        note: layoutsOf in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 263
          - 305
        sha256: ff80adb9a40777e3c2aeb9061edf92dd526003397f97a698f2602912d5ea1da1
        licence: NOASSERTION
        note: agrees in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 312
          - 366
        sha256: 1fbd5b3e247144226054a032eea27b920257c2cfedd06b1149d88e7e99198180
        licence: NOASSERTION
        note: fitsBase in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 375
          - 414
        sha256: 45202d8998a0e8ec9922f802f61db23c39d7231d2466a46bdfbb9aba1af08589
        licence: NOASSERTION
        note: wordsOf in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/meanings.ts
        lines:
          - 425
          - 443
        sha256: 3521ee18e58710dc791bcc1e49b2eb309f9921eecb41f0b0b3e56cb167beeef1
        licence: NOASSERTION
        note: isRoot in meanings.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 81
          - 106
        sha256: 8db5e9e7953aa162c27446d022d0080ecc7d4df4332196971137ba95645744bf
        licence: NOASSERTION
        note: TRIES in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 235
          - 275
        sha256: 812f2557c62ca28fe743e2dda569b1ccc8f8d83b30d2618e0e9f77d46d58f35c
        licence: NOASSERTION
        note: nameBurgs in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 287
          - 325
        sha256: f3790f81f59e59f287592dba9dd69a91e41c612df2c379e7b30a238e5df83475
        licence: NOASSERTION
        note: pickBurg in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 328
          - 359
        sha256: aabfcda3cf6ebf8e8fb32dfd9f7ded9f7055e98494f19b5c19f6caaf610a5640
        licence: NOASSERTION
        note: fillBurg in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 716
          - 755
        sha256: 7067851699fba7cc90e15a0ef0952242792ff46445065e2d9bdf30bd6156cf5d
        licence: NOASSERTION
        note: accept in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 764
          - 808
        sha256: 4bb87b8a0c8184ef1280faac642c974e89a46aa456c70b8101c24997866d3be0
        licence: NOASSERTION
        note: getNeighbor in toponyms-generator.ts
      - kind: code
        repo: Azgaar/Fantasy-Map-Generator
        commit: 65c74ff299b54c144b6aa0b4d66ac37285fd8abc
        path: src/model/society/names/toponyms-generator.ts
        lines:
          - 867
          - 882
        sha256: cade27c38f5b67431709e68441eebc446e055cfd0685fc5c3c83154266821430
        licence: NOASSERTION
        note: proper in toponyms-generator.ts
  - id: galaxykate-tracery
    variant: Tracery grammars
    repo: galaxykate/tracery
    commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
    tech: JavaScript
    licence: Apache-2.0
    summary: "Kate Compton's Tracery expands #symbol# references in text from rule lists recursively, with modifiers such as capitalise and a-or-an, and can weight choices away from rules used recently."
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/grammar.js
        lines:
          - 8
          - 51
        sha256: c4498a0f8fcec99155d26500b844e64c20c1d79f8c6e79b9aed90f51c0052002
        licence: Apache-2.0
        note: loadFrom in grammar.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/grammar.js
        lines:
          - 114
          - 163
        sha256: 47b70efddbd0f5aa7f32c8ca9831475bd2e8608d4d6348f64f0e861eca1398f1
        licence: Apache-2.0
        note: getRule in grammar.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/grammar.js
        lines:
          - 167
          - 185
        sha256: 037b160f2593b5dc3c996e15373c276881c49f711bf82d4135d7498b0d535008
        licence: Apache-2.0
        note: flatten in grammar.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/node.js
        lines:
          - 94
          - 139
        sha256: 5976decbb3b5a098d3a9f349ee73f7221530492ec2680ca49a25162d2dc64b56
        licence: Apache-2.0
        note: preActions in node.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/node.js
        lines:
          - 142
          - 162
        sha256: 3f90e09220bd0eddce7292c38286a923d72da3182469210d618d8e77dde15eee
        licence: Apache-2.0
        note: TextNode in node.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/action.js
        lines:
          - 15
          - 67
        sha256: dd69f02bb33c45947821cab40816a3ac01b9884840d12285eea8003293717602
        licence: Apache-2.0
        note: subactions in action.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/rule/ruleset.js
        lines:
          - 12
          - 41
        sha256: 6335fd48b5c51873b0da83585a275c1567bc9d982b71aef3c21752444fa455d4
        licence: Apache-2.0
        note: totalUses in ruleset.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/rule/ruleset.js
        lines:
          - 70
          - 125
        sha256: 0a6181a70f72f71f32bfb536a0eca9c56902a9667127267cd8ae6c4bd3f258cc
        licence: Apache-2.0
        note: getRandomIndex in ruleset.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/modifiers.js
        lines:
          - 7
          - 23
        sha256: 23ad8661a1c2ac4351629a2dc6034f68a61070f95ff2ef884653f5eac98a2857
        licence: Apache-2.0
        note: isConsonant in modifiers.js
      - kind: code
        repo: galaxykate/tracery
        commit: 11db07cb8e3564477de7b9d1eef0b5bb5bd6f391
        path: js/tracery/modifiers.js
        lines:
          - 32
          - 73
        sha256: 22508acfbbc65b4380cad332b5cafa0a06cf11ee703e29ffbb04957406da1e3e
        licence: Apache-2.0
        note: inQuotes in modifiers.js
related:
  - procedural.markov-rewrite-rules
  - procedural.l-systems
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The source name lists, which are the training data and stay as written."
  - "Names already given to saved characters or places."
---

## Inputs and assumptions

A list of example names per culture or language (tens to hundreds of entries). For phrases, a grammar: a map from symbol names to lists of alternative expansions. A seeded random generator.

## Reference mechanism

The Fantasy Map Generator learns a chain per corpus and caches it by the list object. The chain maps a context (starting with the empty string for the beginning of a word) to the parts that followed it in the examples. Walking it picks a first part from the start entry and keeps appending parts until the word ends inside the requested length range, or gives up when it grows too long or takes too many steps (WALK_STEPS is 20). A strangeness score compares the new word's sounds with the corpus, and a word that sounds foreign is walked again, up to 12 redraws. When a name must be shortened (for example to make a place-name stem), it is cut at a syllable boundary to keep at least 3 letters, then trailing consonants are trimmed until the ending is one that names in the corpus actually close with. Scripts that are written in syllables (Han, kana, Hangul) skip the consonant trimming. Tracery works at the phrase level: text containing #symbol# is expanded by replacing each symbol with a randomly chosen rule for that symbol, recursively, and modifiers like .capitalize or .a are applied to the result; actions can push new rules so a chosen hero name stays the same for the rest of the text.

## Data contract

Chain: map from context string to array of next parts (with repeats acting as weights). walk(names, min, max) returns a string. cut(name, names, syllables) returns a prefix that ends like the corpus. Tracery grammar: Record<string, string[]>; flatten(text) returns the expanded string.

## Implementation sequence

1. Clean the corpus (lower case, strip punctuation) and split each name into parts (letters or syllables).
2. Build the chain: for every position record which part followed the current context, including the empty start context and an end marker.
3. Walk the chain from the start context until the word ends within [min, max] length or the step limit is reached.
4. Score how unusual the word's sounds are against the corpus and redraw if it is too strange.
5. When a shorter stem is needed, cut at syllables and trim the ending to one seen in the corpus.
6. For titles and descriptions, expand a grammar whose leaves call the name generator.

## Pitfalls and failure modes

Small corpora make the chain copy real names verbatim; check generated names against the corpus and reject exact copies. Contexts that are too long reproduce training names, too short produce gibberish. A walk without a step or length cap can loop forever on cyclic chains. Unicode splitting by code unit breaks accented letters and CJK characters; split by grapheme or by the corpus's own syllables.

## Performance notes

Building a chain is linear in corpus size and is cached per list. A walk is a few dozen map lookups, so thousands of names per second are cheap; redraws multiply that by at most the redraw limit. No numbers were measured for this card.

## Test vectors

Corpus [anna, anne]: every walk starts with a, the second part is n, and the only possible words are ann, anna and anne-like endings seen in the corpus. With a walk limit of 20 parts and min 4, max 6, no output is longer than the limit allows. Tracery grammar {origin: ['#a# #a#'], a: ['x']} flattens to 'x x'.

## Alternatives

Syllable tables (prefix, middle, suffix lists) are easier to control but sound repetitive. Character-level neural models capture more style but need training data and code to run. Hand-written grammars alone give total control over form but need many entries to avoid repeats.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: Azgaar/Fantasy-Map-Generator (NOASSERTION), galaxykate/tracery (Apache-2.0), read at the pinned commits above. This card is the registry's own description of that code.
