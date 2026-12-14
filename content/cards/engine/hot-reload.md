---
id: engine.hot-reload
title: Hot reloading game code
summary: "Rebuild game logic as a dynamic library while the game runs: detect the new build, serialise the plugin's state out of the live scenes, unload the old library, load the new one and restore the state into its types."
domain: engine
tags:
  - hot-reload
  - plugins
  - dynamic-library
  - live-coding
  - iteration
  - discovered-via-blueprintbin
status: draft
diagram:
  file: hot-reload.svg
  alt: 'Outline of Hot reloading game code. Left: the 6 steps of the implementation sequence in order, from "Build game code as a dynamic library exposing one entry point" to "Recreate each object from the new library, deserialise its saved state, restore it to its reserved handle and reconnect it". Right: the implementation it describes: Fyrox plugin hot reload (FyroxEngine/Fyrox). Bottom: the main cost note.'
references:
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/plugin/dylib.rs
    lines:
      - 44
      - 79
    sha256: 6b58f15c1ee6e2b5a92507f1540ac4ca44e879b15a2b59c56c93961cfdb58c24
    licence: MIT
    note: PluginEntryPoint in dylib.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/plugin/dylib.rs
    lines:
      - 139
      - 174
    sha256: a7ee2882b27bb2f469afcea00d1ecffccb0ce40882d2b4bd90e0d797507bd7ea
    licence: MIT
    note: source_lib_path in dylib.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/plugin/dylib.rs
    lines:
      - 176
      - 212
    sha256: bbf1377c220e311a0b86e999b003e6ba10a7a4d43f1ea629d377aab4bb2747d9
    licence: MIT
    note: need_reload_clone in dylib.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/plugin/dylib.rs
    lines:
      - 226
      - 277
    sha256: d967f36b2ff1944db1513f5e8bc968d261efba0db4620cd0e203d6914f4b9353
    licence: MIT
    note: fill_and_register in dylib.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/plugin/dylib.rs
    lines:
      - 311
      - 346
    sha256: 75d92d9102b168c523d180e565420828a1c2755c4a41df8c2a3e65a0ca384668
    licence: MIT
    note: try_copy_library in dylib.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/engine/hotreload.rs
    lines:
      - 46
      - 95
    sha256: 111010302f77086da9f3763f19fd5ccf95ea3995fc3fa975a98a304bd2e3e354
    licence: MIT
    note: SceneState in hotreload.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/engine/hotreload.rs
    lines:
      - 111
      - 167
    sha256: 1eb1195df720cb1f5ec85cacab5cb239d86984d81b02a89e34eee14c4abf306a
    licence: MIT
    note: take_reserve in hotreload.rs
  - kind: code
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    path: fyrox-impl/src/engine/hotreload.rs
    lines:
      - 170
      - 205
    sha256: f586db91288d36a3cfaaa4e56d57b780a6f59c4a8e18a9de57376d2e7048e24b
    licence: MIT
    note: deserialize_into_scene in hotreload.rs
implementations:
  - id: fyroxengine-fyrox
    variant: Fyrox plugin hot reload
    repo: FyroxEngine/Fyrox
    commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
    tech: Rust
    licence: MIT
    summary: Fyrox loads game plugins from dynamic libraries copied to a temporary path, watches the source library for changes, and on reload serialises every scene object and script that belongs to the plugin, drops them, swaps the library and deserialises the saved state into the new types.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/plugin/dylib.rs
        lines:
          - 44
          - 79
        sha256: 6b58f15c1ee6e2b5a92507f1540ac4ca44e879b15a2b59c56c93961cfdb58c24
        licence: MIT
        note: PluginEntryPoint in dylib.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/plugin/dylib.rs
        lines:
          - 139
          - 174
        sha256: a7ee2882b27bb2f469afcea00d1ecffccb0ce40882d2b4bd90e0d797507bd7ea
        licence: MIT
        note: source_lib_path in dylib.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/plugin/dylib.rs
        lines:
          - 176
          - 212
        sha256: bbf1377c220e311a0b86e999b003e6ba10a7a4d43f1ea629d377aab4bb2747d9
        licence: MIT
        note: need_reload_clone in dylib.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/plugin/dylib.rs
        lines:
          - 226
          - 277
        sha256: d967f36b2ff1944db1513f5e8bc968d261efba0db4620cd0e203d6914f4b9353
        licence: MIT
        note: fill_and_register in dylib.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/plugin/dylib.rs
        lines:
          - 311
          - 346
        sha256: 75d92d9102b168c523d180e565420828a1c2755c4a41df8c2a3e65a0ca384668
        licence: MIT
        note: try_copy_library in dylib.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 46
          - 95
        sha256: 111010302f77086da9f3763f19fd5ccf95ea3995fc3fa975a98a304bd2e3e354
        licence: MIT
        note: SceneState in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 111
          - 167
        sha256: 1eb1195df720cb1f5ec85cacab5cb239d86984d81b02a89e34eee14c4abf306a
        licence: MIT
        note: take_reserve in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 170
          - 205
        sha256: f586db91288d36a3cfaaa4e56d57b780a6f59c4a8e18a9de57376d2e7048e24b
        licence: MIT
        note: deserialize_into_scene in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 208
          - 239
        sha256: 4a9c172dbfe18f9dfc732a5fd8e56a72af5c36d5a0f1de77e0293a52da16712d
        licence: MIT
        note: deserialize_into_prefab_scene in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 257
          - 308
        sha256: 9f9b407fd6c206c65ec3b101091e96ca6938a3a64c613eb1ad515340d2215dd7
        licence: MIT
        note: on_connected_to_graph in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/hotreload.rs
        lines:
          - 312
          - 366
        sha256: 720448721e15eed043c3651b6f841fa004d711f1831f3dbd6e0e3e7af9d7eefb
        licence: MIT
        note: make_reading_visitor in hotreload.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 1266
          - 1285
        sha256: 9956c8a9148ffa8c2d25e92f6bd66a19e5ff52941b15ef0ba6807c675b4679c2
        licence: MIT
        note: ShaderLoader in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 1567
          - 1601
        sha256: d52e63faf5b06ca541fe5312191011f295f3190acd72d0177bcc17d50b422027
        licence: MIT
        note: handle_plugins_hot_reloading in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2256
          - 2304
        sha256: d55e38a1985eea73d422249aa048b92902b64cd2519f9bd605b2c189529c841d
        licence: MIT
        note: ResourceDependencyGraph in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2411
          - 2429
        sha256: 615ad0c5f4033abc30cf448a79ec2fa61daf3c897135f35c15e207f6a2175f68
        licence: MIT
        note: register_plugin_internal in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2498
          - 2554
        sha256: ad74946609624e3ca03e522a7f2a5008e64a84846a32313e845518b6d16dabf7
        licence: MIT
        note: prepare_to_reload in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2556
          - 2603
        sha256: 07390d3934ff0f7d57381d686558341c8961333b5c41686bd5275dcf53da90c6
        licence: MIT
        note: plugin_assembly_name in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2605
          - 2640
        sha256: 105da8c75990769e0a06a458a191651945c0271e91df55a58f639e17d6b28975
        licence: MIT
        note: resources_to_reload in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2642
          - 2694
        sha256: 1bd29a580b63c90369851ebf625b316ba0300d3f000329e6330d0ea8ee415d67
        licence: MIT
        note: update_or_load_registry in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2696
          - 2750
        sha256: 5cacc3b5d9a8ee23e6baddffc32bc098842d2150d54e7f58b94d198e23de5674
        licence: MIT
        note: on_loaded in mod.rs
      - kind: code
        repo: FyroxEngine/Fyrox
        commit: ab0bc08d4fbd22c6463242f66fc60c6b2481582c
        path: fyrox-impl/src/engine/mod.rs
        lines:
          - 2764
          - 2785
        sha256: cb3ec96b4af43bd5b3f36a1bf3eeff5572a995006b8d8807d462575cc7056694
        licence: MIT
        note: on_reloaded in mod.rs
related:
  - engine.save-load-serialization
  - tooling.frame-profiler
provenance:
  author: agent
  agent: Grok Bot for Ordicta
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
---

## Inputs and assumptions

Game logic built as a separate dynamic library with a known entry point. An engine (the host) that owns scenes and resources and stays running. A serialisation system able to write and read plugin-owned objects.

## Reference mechanism

Fyrox never loads the plugin library from its build location. It copies it to a fresh path first, so the compiler can overwrite the original while the game holds the copy open, and it watches the original for modification. When the build changes, the engine reloads at a safe point between frames. reload_plugin first asks the plugin to prepare, then collects, from every scene, the nodes and scripts whose types come from that plugin's assembly, serialises them with the visitor into a scene state, and removes them from the scenes, taking care to keep their slots reserved so handles held by other objects remain valid. The plugin's own data is serialised too. With no live objects of the old types left, the old library is unloaded and the new copy is loaded and its entry point called to register types again. Each saved object is deserialised into a fresh instance created from the new library's constructors and put back into its reserved slot, then reconnected to the scene graph. Shaders and other resources reload through the resource dependency graph by a similar change-watching path.

## Data contract

Plugin entry point: a C ABI function returning the plugin object. Dynamic plugin: source path, loaded copy path, watcher, need-reload flag. Scene state: list of (handle, serialised node or script). Engine: plugins list, reload_plugin(index), handle_plugins_hot_reloading() called once per frame.

## Implementation sequence

1. Build game code as a dynamic library exposing one entry point.
2. Copy the built library to a unique temporary path and load that copy; watch the original.
3. When the original changes, wait for a safe point between frames.
4. Serialise every object whose type comes from the plugin, and the plugin's own state; remove the objects but reserve their handles.
5. Unload the old library, load a new copy and register its types.
6. Recreate each object from the new library, deserialise its saved state, restore it to its reserved handle and reconnect it.

## Pitfalls and failure modes

Any pointer into the old library that survives the unload (a function pointer, a vtable, a static string) crashes the game; all plugin objects must be serialised and destroyed first. Changing a type's layout is fine only because state goes through named-field serialisation; raw memory copies would break. Threads still running plugin code during unload crash. Some platforms lock a loaded library file, which is why the copy step exists.

## Performance notes

A reload takes as long as serialising and restoring the affected objects plus loading the library, typically well under a second for small scenes, versus restarting the game. No numbers were measured for this card.

## Test vectors

Changing a script's movement speed constant and rebuilding updates the running object's behaviour without resetting its position. Adding a new field to a script type initialises it to its default on reload while other fields keep their values. Objects of types from the engine itself are untouched by a plugin reload.

## Alternatives

Scripting languages (Lua, C#, GDScript) give hot reload for free by reloading scripts. Live++ and similar tools patch functions in a running native process without serialising state. Restarting quickly with save states is the simplest fallback.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: FyroxEngine/Fyrox (MIT), read at the pinned commits above. This card is the registry's own description of that code.
