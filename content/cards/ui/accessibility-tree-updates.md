---
id: ui.accessibility-tree-updates
title: "Accessibility tree for custom UI: stable ids, partial updates and change events"
summary: Describe your own drawn UI to screen readers as a tree of nodes with stable ids. Send only the nodes that changed, apply them with strict consistency checks, and turn the difference into added, updated, removed and focus-moved events.
domain: ui
tags:
  - accessibility
  - ui
  - tree
  - screen-reader
  - focus
  - diffing
  - discovered-via-blueprintbin
status: draft
diagram:
  file: accessibility-tree-updates.svg
  alt: 'Outline of Accessibility tree for custom UI: stable ids, partial updates and change events. Left: the 6 steps of the implementation sequence in order, from "Give every widget a stable id" to "Queue action requests from the platform and run them on your own thread at a safe point". Right: the implementation it describes: AccessKit tree and consumer (AccessKit/accesskit). Bottom: the main cost note.'
references:
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit/src/lib.rs
    lines:
      - 703
      - 750
    sha256: f50bd243255db72b93b0bfb93ff484ff9db2af4c041692554413313a312f4fe9
    licence: BSD-3-Clause
    note: NodeId in lib.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit/src/lib.rs
    lines:
      - 3212
      - 3262
    sha256: 543b129928dfe052813b95b50158e017c6beb4930618c33c7c1b86c9d16a4876
    licence: BSD-3-Clause
    note: TreeUpdate in lib.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit/src/lib.rs
    lines:
      - 3332
      - 3388
    sha256: 8d0c233ce53d251a7856bd067e29ac0f7c43c743af77c3ac5c1db9888398b341
    licence: BSD-3-Clause
    note: ActionRequest in lib.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit_consumer/src/tree.rs
    lines:
      - 229
      - 274
    sha256: a7b249a04a5216d805ec3347fc01c90ef29e2677063e3391d7d8b6f4403779cc
    licence: BSD-3-Clause
    note: seen_child_ids in tree.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit_consumer/src/tree.rs
    lines:
      - 275
      - 333
    sha256: 37f94181f68f112ba7eb64455a6f54a0f30322d1e6855be417f1eba6b452e729
    licence: BSD-3-Clause
    note: pending_children in tree.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit_consumer/src/tree.rs
    lines:
      - 398
      - 448
    sha256: 7289027476ac97ad7b52121e111e07c75a2ef61665dac0e546363b62a0d25c4f
    licence: BSD-3-Clause
    note: traverse_subtree in tree.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit_consumer/src/tree.rs
    lines:
      - 525
      - 546
    sha256: 9616303d34d30b037ffec59009268f95a48d14d0cc57003d691fceed583ab1e2
    licence: BSD-3-Clause
    note: focus_id in tree.rs
  - kind: code
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    path: accesskit_consumer/src/tree.rs
    lines:
      - 643
      - 680
    sha256: dd8349551bad006d23bb7617654a5c557a125f627db8f825ca75447e1c25d23e
    licence: BSD-3-Clause
    note: process_changes in tree.rs
implementations:
  - id: accesskit-accesskit
    variant: AccessKit tree and consumer
    repo: AccessKit/accesskit
    commit: d86ab45289977a33d84410ef89134d0386fe4a25
    tech: Rust
    licence: BSD-3-Clause
    summary: The application builds a tree of nodes with stable numeric ids, sends full initial trees on request and incremental updates after that, and a consumer applies each update to a copy of the tree, tracks parents and unreachable children, and calls a handler with the exact set of changes.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit/src/lib.rs
        lines:
          - 703
          - 750
        sha256: f50bd243255db72b93b0bfb93ff484ff9db2af4c041692554413313a312f4fe9
        licence: BSD-3-Clause
        note: NodeId in lib.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit/src/lib.rs
        lines:
          - 3166
          - 3194
        sha256: 2a810f911374b31005851116782d9e1cc9780ca080f7b01c538bd812a60d1611
        licence: BSD-3-Clause
        note: TreeInfo in lib.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit/src/lib.rs
        lines:
          - 3212
          - 3262
        sha256: 543b129928dfe052813b95b50158e017c6beb4930618c33c7c1b86c9d16a4876
        licence: BSD-3-Clause
        note: TreeUpdate in lib.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit/src/lib.rs
        lines:
          - 2533
          - 2550
        sha256: b700d65619e9ae7c3d465dc58e7a07a38c43e4a8f1d2f4866d50bee974cddc5f
        licence: BSD-3-Clause
        note: set_tree_id in lib.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit/src/lib.rs
        lines:
          - 3332
          - 3388
        sha256: 8d0c233ce53d251a7856bd067e29ac0f7c43c743af77c3ac5c1db9888398b341
        licence: BSD-3-Clause
        note: ActionRequest in lib.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 182
          - 227
        sha256: d2c75512156812784bb4090510c41151fe657066f10098c6b82e2672301a2f59
        licence: BSD-3-Clause
        note: record_graft in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 229
          - 274
        sha256: a7b249a04a5216d805ec3347fc01c90ef29e2677063e3391d7d8b6f4403779cc
        licence: BSD-3-Clause
        note: seen_child_ids in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 275
          - 333
        sha256: 37f94181f68f112ba7eb64455a6f54a0f30322d1e6855be417f1eba6b452e729
        licence: BSD-3-Clause
        note: pending_children in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 398
          - 448
        sha256: 7289027476ac97ad7b52121e111e07c75a2ef61665dac0e546363b62a0d25c4f
        licence: BSD-3-Clause
        note: traverse_subtree in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 450
          - 488
        sha256: 1df3b17ba44688833b683771b3e59d730c537fd49843011760a3becfe2b6ed69
        licence: BSD-3-Clause
        note: pending_grafts in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 525
          - 546
        sha256: 9616303d34d30b037ffec59009268f95a48d14d0cc57003d691fceed583ab1e2
        licence: BSD-3-Clause
        note: focus_id in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 595
          - 641
        sha256: 526df0dcd15ee57b28a1928a7f12515d26ff1508cd7e5e79e562eb60ff22755f
        licence: BSD-3-Clause
        note: update_and_process_changes in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/tree.rs
        lines:
          - 643
          - 680
        sha256: dd8349551bad006d23bb7617654a5c557a125f627db8f825ca75447e1c25d23e
        licence: BSD-3-Clause
        note: process_changes in tree.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 138
          - 179
        sha256: 3ea81f22372ac4fdf9a1ec2569eb1a4e20a2e1fabd3dec71b9c80e6ba4ed3e97
        licence: BSD-3-Clause
        note: filtered_parent in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 289
          - 336
        sha256: c7157c6ddc92fdd3fb6a62efe169b38738982981717a785c0c4cfeead7a13339
        licence: BSD-3-Clause
        note: bounding_box in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 344
          - 395
        sha256: 0d7357dd939ac2e8164a4cb3da8f689273325305dcebaba4c9ee2debd6a3cf21
        licence: BSD-3-Clause
        note: hit_test in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 457
          - 459
        sha256: 139bf5f140926acc6a74e82e625cbb4bf323521fd48cb866c7370ddc3f82d684
        licence: BSD-3-Clause
        note: is_hidden in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 548
          - 560
        sha256: 5300ea4e0276a7de9f20fde7e432817e42b373e4fba4c90b4b6427d87ec35af1
        licence: BSD-3-Clause
        note: fetch_inherited_flag in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 1002
          - 1007
        sha256: d5584ac7ee6dd4c301d0cd5b5e77090ea9e22c97ee6693b2032c227c3b10284f
        licence: BSD-3-Clause
        note: active_descendant in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/filters.rs
        lines:
          - 10
          - 52
        sha256: f15b3564d94570bc2328216ed515d37669b4a3ae959064acc1749c739f3db208
        licence: BSD-3-Clause
        note: common_filter_base in filters.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/filters.rs
        lines:
          - 54
          - 99
        sha256: ac82f83cc03d8abc9c586dbe0092f38423996e9d8599d9b29b1e900372d88686
        licence: BSD-3-Clause
        note: common_filter_with_root_exception in filters.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/iterators.rs
        lines:
          - 255
          - 294
        sha256: 6d536af038fb75371272b0231aef595e6e7bf4828121bdb4db274c84c0cd398c
        licence: BSD-3-Clause
        note: next_filtered_sibling in iterators.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/iterators.rs
        lines:
          - 296
          - 335
        sha256: 039fa8d748d0222027374f26d530c2692d02e3a83ae63b5ecda57abc8734eb8f
        licence: BSD-3-Clause
        note: previous_filtered_sibling in iterators.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/node.rs
        lines:
          - 1049
          - 1085
        sha256: b6fd472e81bd210059ec82825d4edc5115b9bf742204357f2444f5dde6f349f7
        licence: BSD-3-Clause
        note: first_filtered_child in node.rs
      - kind: code
        repo: AccessKit/accesskit
        commit: d86ab45289977a33d84410ef89134d0386fe4a25
        path: accesskit_consumer/src/iterators.rs
        lines:
          - 484
          - 533
        sha256: 25e6958ccd464ba6ce6abea07b53695e2301105013359d4bb28be152944e2dc8
        licence: BSD-3-Clause
        note: FilteredChildren in iterators.rs
related:
  - ui.immediate-mode-ui
  - gameplay.input-rebinding
  - gameplay.dialogue-scripting
  - engine.generational-slot-map
  - gameplay.single-step-undo
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "The visual UI. The accessibility tree describes it without changing layout or drawing."
  - "Node ids once assigned, which stay stable across updates."
---

## Inputs and assumptions

A game or tool that draws its own widgets and so has no native controls for assistive technology to read. A way to give each widget a stable id that survives frames (not an index that shifts), a role and name for each widget, a focus notion, and a platform adapter that exchanges updates and action requests with the operating system. The code behind this card covers the tree model and the update consumer; the platform adapters and the full node property list are not covered.

## Reference mechanism

The application owns a tree of nodes. Each node has an id that is unique within its tree and stable over time, an ordered list of child ids, and properties such as role, name, bounds and text selection. The tree also carries global information: the id of the root and the name and version of the UI toolkit. Instead of resending the tree, the application sends an update: a list of nodes that are new or changed, the tree identity, and the id of the focused node, which must be given with every update even when it did not change. A node in the list replaces the stored node with that id wholesale, so unchanged fields must be repeated. Adding a widget means sending the new node together with its parent updated to include the child id; removing one means sending the parent with the child id removed and not sending the child or any of its descendants. A node that is neither the root nor reachable as the child of a node in the tree or in the same update is an error. The consumer keeps two copies of the tree, the current state and the next state. Applying an update walks the node list. For each node it removes the node from a set of unreachable ids, then looks at each child id: a duplicate child anywhere in the update is an error; a child already in the tree gets its parent and index refreshed and is marked updated if they changed; a child that is new but present in the update is added; a child that appears before its own node in the list is parked until it arrives. For a node already in the tree, any old child that this update no longer lists is marked unreachable, and if the data differs from what was stored the node is marked updated. After the walk, anything still parked is an error, and each unreachable id is removed together with its whole subtree using an explicit stack, which also queues any grafted subtrees below. A graft node is a placeholder whose single child is the root of another tree with its own id space, which lets separate parts of an application, such as an embedded view, send their own updates; a graft node may not also list children, and one subtree can have only one graft parent. The effective focus is then recomputed. Finally the consumer reports changes in a fixed order: added nodes, updated nodes with the old and new versions, then, if the focused node changed, an update for the old and new focus nodes (so their focus state is announced even if their data did not change) followed by a focus-moved event, and last the removed nodes using the old copy. The next state then becomes the current state. When the operating system asks for the tree for the first time, the application must produce a full tree, not an incremental one, because the adapter may call that request repeatedly. Requests from assistive technology come back as action requests naming a tree, a node id and an action with optional data, and the application queues them rather than blocking.

## Data contract

Node { id, children[], role, name?, bounds?, textSelection?, treeId? }. TreeUpdate { nodes: [(id, Node)], tree?: { root, toolkitName?, toolkitVersion? }, treeId, focus }. Consumer.apply(update): for each (id, node): unreachable -= id; for child in node.children: reject duplicates; link child; if node existed: unreachable += (old children - seen children); if node != stored: updated += id. Then remove unreachable subtrees; fail if any parked node or child remains. Events: added, updated(old, new), focusMoved(old, new), removed.

## Implementation sequence

1. Give every widget a stable id; a hash of its identity path works if the widget has no natural key.
2. On activation build a full tree with roles, names, bounds and the focused id.
3. Each frame, diff your widgets against the last frame and send only changed nodes plus their changed parents.
4. Always include the current focus id.
5. In the consumer, apply updates with the checks above and emit events in the fixed order.
6. Queue action requests from the platform and run them on your own thread at a safe point.
7. Release the stored tree when the platform deactivates accessibility and rebuild on the next request.

## Pitfalls and failure modes

Using array indices as ids makes every sibling look changed when one is inserted. A node that is replaced wholesale must repeat all unchanged properties, otherwise they vanish. Forgetting to update the parent when adding or removing a child is the most common error and the consumer treats it as a hard failure. Focus must be a node in the tree; when the focused widget is removed, set focus to the root or another node in the same update. Sending placeholder trees to buy time is wrong; the adapter supplies its own until the real tree arrives. A graft node with children, or two grafts for one subtree, is an error. Updating on every frame without diffing floods the platform bridge.

## Performance notes

Applying an update costs time proportional to the nodes in the update plus the size of any removed subtrees; the stored copy is keyed by id so lookups are constant time. Unchanged nodes cost nothing. A typical frame with no change should send nothing. No timings were measured for this card.

## Test vectors

Start with root 1 holding 2 and 3. An update containing node 2 with a different name gives one updated event. An update with node 1 listing children [2, 3, 4] and node 4 gives added 4 and updated 1. An update with node 1 listing [3] and nothing else gives updated 1 and removed 2. An update that lists node 4 but not as any node's child fails. If focus moves from 2 to 3 with no data change, both 2 and 3 get an updated event, then focus moved.

## Alternatives

Hooking each widget to a native control gives accessibility for free but forces native widgets into a custom UI. A web view's DOM is a ready-made accessibility tree. Sending the full tree each frame is simple and costly. Speech output driven only by game events works for simple games but does not allow navigation or exploration by the user.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: AccessKit/accesskit (BSD-3-Clause), read at the pinned commits above. This card is the registry's own description of that code.
