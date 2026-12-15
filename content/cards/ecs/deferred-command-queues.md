---
id: ecs.deferred-command-queues
title: Deferred command queues
summary: Let parallel systems request structural changes (spawn, despawn, add a component) without touching the world, by recording each request in the system's own queue of packed, type-erased commands, applied at the next sync point.
domain: ecs
tags:
  - commands
  - deferred
  - structural-changes
  - type-erasure
  - sync-point
status: draft
diagram:
  file: deferred-command-queues.svg
  alt: "Left top, two systems running side by side, each with its own command queue; a spawn gets its entity id at once but only appends a command. Below, one queue as a byte buffer: each command is a small header holding a function pointer, followed directly by the command's bytes, packed with no padding. At the sync point the queues are applied to the world in order: each header's function reads its command out, applies it and moves the cursor past it. Right, the steps Bevy follows."
demo:
  id: cmdqueue
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/world/command_queue.rs
    lines:
      - 36
      - 55
    sha256: 74db9325393bb8b3d0cc0d395ac0cebb1f3b6aba1b6251927f899cbaf1193ebd
    licence: MIT OR Apache-2.0
    note: CommandQueue - one byte buffer densely holding commands of different types; the comment explains it avoids a Vec of boxed commands for speed, because commands are used constantly and cannot be applied in parallel.
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/world/command_queue.rs
    lines:
      - 151
      - 174
    sha256: 3b80bb6257a003770fa35ea4165c1e1d67dad0193a3ac96196ebdbeca3901992
    licence: MIT OR Apache-2.0
    note: push - reserve space for a packed (metadata, command) pair, write both with one unaligned write at the end of the buffer, and extend the length; the metadata is a single function pointer that knows the command's concrete type.
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/world/command_queue.rs
    lines:
      - 178
      - 189
    sha256: d73c7660ab75bf8d28bddbfa666208f1e340cc7dc3bda0394b9263da17c848f6
    licence: MIT OR Apache-2.0
    note: apply - flush the world's own queue first, then run this queue's commands against the world from the start, which also clears it.
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/world/command_queue.rs
    lines:
      - 294
      - 336
    sha256: 1b4a48002f6f4d4cfe7637630e2dc15e15ee3d37687618281a4c6390e96337c2
    licence: MIT OR Apache-2.0
    note: CommandQueueRunner::run - read the metadata at the cursor, step past it and call its function on the next bytes, which reads the command out, applies or drops it and advances the cursor by its size; the buffer pointer is re-read each time, as a command may grow the queue.
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/system/commands/mod.rs
    lines:
      - 283
      - 292
    sha256: 3a475c60ccf19f92253bb71e55afec5b8a79c0b427b349a3e7b7b6e46f82f443
    licence: MIT OR Apache-2.0
    note: Commands::spawn - reserve the entity id from the allocator right away, queue a closure that spawns the bundle at that id later, and return a handle for queuing more commands on that entity.
  - kind: code
    repo: bevyengine/bevy
    commit: 2ac231e6737bbb0a7ab4aa9b0a0d963bbabf2d0c
    path: crates/bevy_ecs/src/world/command_queue.rs
    lines:
      - 214
      - 223
    sha256: 2ce444daa14b02d7a07275ef63e164cb91f305253159a3f867f4cb408bdfee2f
    licence: MIT OR Apache-2.0
    note: Drop - a queue dropped with commands still in it logs a warning (unless silenced) and drops the unapplied commands safely.
  - kind: doc
    title: Bevy API documentation, Commands
    url: https://docs.rs/bevy/latest/bevy/ecs/system/struct.Commands.html
related:
  - ecs.system-scheduling
  - ecs.archetype-storage
  - ecs.sparse-set-storage
  - ecs.change-detection
  - engine.generational-slot-map
  - engine.bump-arena-allocator
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

In an entity component system (ECS), systems iterate over tables of components, often several systems at once on different threads. Structural changes (spawning or despawning an entity, adding or removing a component) move data between those tables, so they cannot happen while anyone is iterating. A deferred command queue solves this: a system records what it wants to change as a command, carries on, and the engine applies all recorded commands later, at a point where nothing else is running. Inputs: commands of many different types (spawn with these components, insert, remove, despawn, or any closure that takes the whole world), a world to apply them to, and an entity allocator that can hand out ids without touching the world.

## Reference mechanism

In Bevy, a system asks for Commands as a parameter. Each system gets its own CommandQueue, so systems running in parallel never contend for one queue. The queue is a single growable byte buffer rather than a list of boxed objects: the source comments say this is a deliberate speed choice, because commands are used constantly and applying them cannot be parallelised.

Pushing a command writes a small header followed immediately by the command's own bytes, packed with no padding. The header is just one function pointer, generated for that command's concrete type. That function knows how to read the command back out of the bytes, apply it to the world (or just drop it, when the queue is being discarded), and move the read cursor forward by the command's size. A command with no data takes only the header's space.

Applying the queue walks it from the start: read the header at the cursor, step past it, call the function on the bytes that follow, repeat until the end. The pointer to the buffer is fetched again before every command because applying one command can queue more and make the buffer move. After each command the world's own queue is flushed too, so commands queued by a command take effect straight away. Applying a system's queue first flushes the world's queue, so ordering stays predictable.

Spawning needs one extra trick: the caller usually wants the new entity's id immediately, to attach more components or store it. Commands::spawn reserves an id from the entity allocator straight away and queues a closure that creates the entity at that id later, so the id can be used in other commands before the entity exists. The scheduler decides when queues are applied: at explicit or automatically inserted sync points between systems (see the system scheduling card). A queue dropped with unapplied commands logs a warning, because that usually means a bug, and still drops the commands properly so nothing leaks. The Bevy documentation also notes that commands can return errors, which go to a configurable error handler.

## Data contract

Queue: one byte buffer; entries are [function pointer | command bytes], packed, read with unaligned loads. Command: any type with an apply(world) method, including closures. Entity ids: reserved up front by an allocator that works without exclusive world access. Apply: needs exclusive access to the world; runs entries in the order they were pushed. Sync points: chosen by the scheduler.

## Implementation sequence

1. Give each system (or thread) its own queue.
2. push: append header (type-specific apply-or-drop function) and command bytes in one write.
3. For spawns, reserve the entity id now and record the id inside the command.
4. At a sync point, with exclusive world access, walk each queue in a fixed system order: read header, call it, advance by the returned size.
5. Re-read the buffer pointer after each command; flush commands queued by commands.
6. Clear the queue (keep its memory for next frame).
7. On drop with leftovers, warn and drop each command properly.

## Pitfalls and failure modes

Changes are not visible until the sync point, so a system that spawns an entity cannot query it in the same pass; order the reader after a sync point. Commands aimed at an entity that another command despawned earlier in the same flush fail, so they need an error policy (Bevy routes them to a handler and warns by default for despawn). Applying queues in a non-deterministic order (for example by thread finish time) makes the simulation non-deterministic. Packed, unaligned storage must be read with unaligned loads, and each command must be moved out exactly once, or it is dropped twice or leaked. Too many sync points stall all threads; batching structural changes into few sync points is the point of the design. Holding pointers into the buffer while applying commands is unsafe, because the buffer can grow and move.

## Performance notes

Pushing is a bump append into a reused buffer; applying is one indirect call per command plus the structural change itself, which is usually the real cost. No timings were taken for this card.

## Test vectors

Layout worked out from the cited code, assuming a 64-bit target where a function pointer is 8 bytes: each entry takes 8 bytes of header plus the command's size, with no padding; a command with no data (a zero-sized type) takes exactly 8 bytes, and a command holding one 8-byte entity id takes 16. Ordering: pushing spawn(A), insert(A, Health), despawn(B) and then applying runs them in that order; if B was already despawned by an earlier command in the same flush, the despawn goes to the error handler (a warning by default) instead of crashing. These follow from the code; no program was run for this card.

## Alternatives

Applying structural changes immediately with locks or by forbidding parallel systems. Flecs-style deferred mode, where the world itself records operations while iteration is in progress and merges them afterwards. Unity's EntityCommandBuffer, played back at chosen points in the frame. A list of boxed command objects (simpler, more allocations). Double-buffered worlds, where systems read last frame's state and write into a new one.
