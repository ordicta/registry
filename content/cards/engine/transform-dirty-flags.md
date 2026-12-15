---
id: engine.transform-dirty-flags
title: Scene graph world transforms with dirty flags
summary: Cache each object's world transform and recompute it only when its local transform changed or an ancestor's did, using a dirty flag per node and a force flag passed down during one depth-first walk per frame.
domain: engine
tags:
  - scene-graph
  - transform-hierarchy
  - dirty-flag
  - matrices
  - caching
status: draft
diagram:
  file: transform-dirty-flags.svg
  alt: "Left, a scene graph tree: a root, a car node with two wheel children, and a tree node with a leaf child. The car is marked dirty after it moved, so during the traversal its world matrix is recomputed and force is passed down, recomputing both wheels; the tree and its leaf are clean and skipped. Below, the rule at each node: if dirty or forced, world = parent world x local, clear the flag, force the children; and the caveat that three.js rebuilds every local matrix by default unless automatic updates are turned off. Right, the steps of three.js updateMatrix and updateMatrixWorld."
demo:
  id: dirtyxform
  animated: true
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/core/Object3D.js
    lines:
      - 1171
      - 1190
    sha256: fa1d92cc6d6c48f88889c63e2b39ce5ddf41d78771240ba58b99e01040760fea
    licence: MIT
    note: updateMatrix - rebuild the local matrix from position, rotation and scale (and pivot) and set the world-matrix dirty flag.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/core/Object3D.js
    lines:
      - 1192
      - 1241
    sha256: 2d2d2ee71ca8918a6bb445e23b5016394e62162859f3d3a04b8dd9f826fdfbf5
    licence: MIT
    note: updateMatrixWorld - both automatic flags are on by default; recompute the world matrix only if the flag is set or a parent changed, clear the flag, and pass force down so every descendant of a changed node is recomputed.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/core/Object3D.js
    lines:
      - 1253
      - 1305
    sha256: 75bda519e7f155ea35342f1dd394e74304328e84b72e340c24b99172834c46f0
    licence: MIT
    note: updateWorldMatrix - the targeted version that can walk up through the parents first, used when one object's world position is needed between frames, and returns whether anything changed.
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/renderers/WebGLRenderer.js
    lines:
      - 1678
      - 1682
    sha256: e007a5a15051ad247633f4e8ae5202e5a5638ebe99158b26738ba098e7ee3bc0
    licence: MIT
    note: The renderer updates the whole scene's world matrices once per render, then the camera's if it has no parent.
  - kind: doc
    title: Robert Nystrom, Game Programming Patterns, Dirty Flag
    url: https://gameprogrammingpatterns.com/dirty-flag.html
  - kind: doc
    title: three.js manual, Matrix transformations
    url: https://threejs.org/manual/#en/matrix-transformations
related:
  - ecs.change-detection
  - engine.floating-origin-rebasing
  - ecs.system-scheduling
  - animation.linear-blend-skinning
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

A tree of objects (a scene graph): every object has at most one parent and any number of children, and stores its position, rotation and scale relative to its parent. A wheel is placed relative to its car, the car relative to the world. Rendering, physics and audio need each object's world transform, the product of all the local transforms from the root down to it. Most objects in a typical scene do not move in a given frame, and many that do move are leaves, so recomputing every world matrix every frame wastes work, while recomputing one every time someone asks for it repeats the same multiplications up the tree.

## Reference mechanism

The dirty flag pattern, as Robert Nystrom describes it, keeps a cached result next to the inputs it is derived from and a flag that says the cache is out of date. Changing an input sets the flag; the expensive work runs later, once, when the result is needed, and clears the flag. For transforms the inputs are the local position, rotation and scale, and the cache is the world matrix.

three.js shows the pattern in a small, widely used form. Each Object3D has a local matrix, a world matrix and a matrixWorldNeedsUpdate flag. updateMatrix rebuilds the local matrix from position, quaternion and scale (and an optional pivot) and sets the flag. Once per render, the renderer calls updateMatrixWorld on the scene root, and that walks the whole tree depth first. At each object: if the object rebuilds its local matrix automatically (matrixAutoUpdate, on by default), it calls updateMatrix first. Then, if the flag is set or the caller passed force, it recomputes the world matrix as parent world times local (or copies the local matrix at the root), clears the flag and sets force to true for its own children. A child of a moved object must be recomputed even though its own local matrix has not changed, and passing force down is how the change reaches it without each child checking its ancestors. Objects that are clean and whose ancestors are all clean skip the multiplication.

Code that needs a world position between frames, for example to aim at an object right after moving it, calls updateWorldMatrix instead. It can first walk up and bring the parents up to date (returning whether any of them changed, which turns force on for this object), and optionally walk down through the children. Objects can also opt out: setting matrixWorldAutoUpdate to false leaves the world matrix as the game wrote it.

## Data contract

Node: position, rotation, scale (local), localMatrix, worldMatrix, dirty (bool), autoLocal (bool), autoWorld (bool), parent, children. setLocal(...): change the fields, then rebuild localMatrix and set dirty (three.js does this in updateMatrix). updateWorld(node, force): if autoLocal, rebuild localMatrix and set dirty; if dirty or force: if autoWorld, worldMatrix = parent ? parent.worldMatrix x localMatrix : localMatrix; dirty = false; force = true. For each child: updateWorld(child, force). Called once per frame from the root, before culling and drawing. updateWorldUp(node): bring the parent chain up to date first, then this node, returning whether it changed.

## Implementation sequence

1. Store local position, rotation and scale per node, plus the local and world matrices and a dirty flag.
2. Make every setter (or one explicit call after a batch of edits) rebuild the local matrix and set the flag.
3. Once per frame, after gameplay and physics and before rendering, traverse from the root, recomputing world matrices for dirty nodes and passing force to their subtrees.
4. Provide a targeted update that walks up the parent chain for code that needs a fresh world transform mid-frame.
5. For static scenery, turn off automatic local rebuilding so clean nodes really stay clean.
6. Re-parenting changes the meaning of the local transform: mark the moved node dirty (and keep or convert its world transform as the API promises).

## Pitfalls and failure modes

In three.js, automatic local updates are on by default, and updateMatrix sets the flag every time it runs, so by default every object is rebuilt and recomputed every frame; the flag only saves work for objects with automatic local updates turned off, which then need an explicit updateMatrix after each change. Reading a world matrix after moving a parent but before the next traversal returns last frame's value; use the targeted upward update. A recursive traversal can overflow the stack on very deep hierarchies; flatten it or iterate. The full traversal still visits every node to check flags, so a mostly static scene with a million nodes still pays for the walk; engines that need more keep lists of dirty roots or skip whole clean subtrees. Forgetting to mark the node dirty when re-parenting leaves it in the wrong place. Non-uniform scale on a parent followed by a rotated child shears the child, which no position, rotation and scale can describe when decomposing back.

## Performance notes

A world update is one 4 x 4 matrix multiply per recomputed node; the saving is in the nodes skipped. Depth-first order keeps a parent's freshly computed world matrix hot in cache for its children. For large crowds, a flat array sorted so parents come before children replaces the recursion with one loop. No timings were taken for this card.

## Test vectors

Traced by hand from the cited code on 15 Dec 2026, with a chain root R, child A and grandchild B, each translated 1 along x, all clean after a first update (B's world x is 3). With automatic local updates off on all three: set A's x to 2 and call A.updateMatrix(), then R.updateMatrixWorld(): R is skipped (clean, no force), A is recomputed and passes force, B is recomputed by force; 2 multiplies instead of 3, and B's world x becomes 4. Calling R.updateMatrixWorld() again with nothing changed recomputes nothing. With automatic local updates on (the default), the same call recomputes all three every time. A.updateWorldMatrix(true, false) after moving R and calling R.updateMatrix() returns true and updates R and A, but not B.

## Alternatives

Recompute every world matrix every frame in a flat, parent-sorted array, which is simple and fast when most things move. Lazy evaluation on read, where asking for a world transform walks up and fixes dirty ancestors. ECS transform propagation driven by change detection, which processes only changed roots and their subtrees, often in parallel. Storing world transforms only and computing locals on demand, for scenes that are mostly flat.
