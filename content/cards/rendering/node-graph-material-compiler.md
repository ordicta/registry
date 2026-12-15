---
id: rendering.node-graph-material-compiler
title: Compiling a material node graph into shader code
summary: Turn a graph of material nodes into one shader by building it in stages (set up, analyse usage, generate), caching per-node data per shader stage, and emitting a function per input or a variable for any value used more than once.
domain: rendering
tags:
  - shader-graph
  - node-graph
  - codegen
  - materials
  - procedural-textures
  - webgpu
  - discovered-via-blueprintbin
status: draft
diagram:
  file: node-graph-material-compiler.svg
  alt: 'Outline of Compiling a material node graph into shader code. Left: the 6 steps of the implementation sequence in order, from "Represent every node as data" to "Substitute parameters as uniforms (so sliders do not recompile) and rewrite template names from the end of the text". Right: the 2 implementations the card compares: three.js node builder (mrdoob/three.js), Material Maker generators (RodZill4/material-maker). Bottom: the main cost note.'
references:
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/nodes/core/NodeBuilder.js
    lines:
      - 3956
      - 4012
    sha256: b3b5116766e62b5f22e1fd6211515b2b026d63c7aa987bc02e1a9d60f28d4e6e
    licence: MIT
    note: build in NodeBuilder.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/nodes/core/NodeBuilder.js
    lines:
      - 2322
      - 2358
    sha256: 4bd6d18a684ca22029c371ea00ac4039abcfe5fdbf52d553f383d33ac9d46ea0
    licence: MIT
    note: getDataFromNode in NodeBuilder.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/nodes/tsl/TSLCore.js
    lines:
      - 785
      - 830
    sha256: 55f2469709cee6cf0cdaf20a44cf6eeb226335e9ca985d8555977d879fd99222
    licence: MIT
    note: increaseUsage in TSLCore.js
  - kind: code
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    path: src/materials/nodes/NodeMaterial.js
    lines:
      - 487
      - 516
    sha256: 9053515b1a81da4d6ac76b027c8e3768e22b2548846e7ff80eb4c1d37712d40a
    licence: MIT
    note: setup in NodeMaterial.js
  - kind: code
    repo: RodZill4/material-maker
    commit: 8ab66fa760e241a125cfcacf54a204778d349f51
    path: addons/material_maker/engine/nodes/gen_shader.gd
    lines:
      - 486
      - 534
    sha256: 5099c20f54ba578e9d958115636433334bf94b0865dc136bef781685d57364fa
    licence: MIT
    note: generate_input_function in gen_shader.gd
  - kind: code
    repo: RodZill4/material-maker
    commit: 8ab66fa760e241a125cfcacf54a204778d349f51
    path: addons/material_maker/engine/nodes/gen_shader.gd
    lines:
      - 641
      - 698
    sha256: 3382dd8fb2e94e0df3bbb6e87ab32c7e8dc8039a3b3fc73b636662f4661be18e
    licence: MIT
    note: replace_variables in gen_shader.gd
  - kind: code
    repo: RodZill4/material-maker
    commit: 8ab66fa760e241a125cfcacf54a204778d349f51
    path: addons/material_maker/engine/nodes/gen_shader.gd
    lines:
      - 726
      - 765
    sha256: 5e96c2476bac166807568e1a0aadd39201d8b3bf796644354617832501c44af3
    licence: MIT
    note: _get_shader_code in gen_shader.gd
  - kind: code
    repo: RodZill4/material-maker
    commit: 8ab66fa760e241a125cfcacf54a204778d349f51
    path: addons/material_maker/engine/nodes/gen_graph.gd
    lines:
      - 168
      - 185
    sha256: 65536fa85d1174f95ca6c81d7934a8db39ad4d1a08e034d940de66fecc48b626
    licence: MIT
    note: get_port_source in gen_graph.gd
implementations:
  - id: mrdoob-three-js
    variant: three.js node builder
    repo: mrdoob/three.js
    commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
    tech: JavaScript
    licence: MIT
    summary: A builder walks the graph in build stages (setup, analyze, generate) once per shader stage, analysing the fragment stage before the vertex stage so varyings are known, keeps per-node data in a cache keyed by node and stage, counts uses so a value read twice becomes a variable, and finally assembles the code for the chosen back end.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 315
          - 341
        sha256: 73d7817f676fa9fd84559b13d61238665f2c233328d1e8b3ef6032ee7a011d75
        licence: MIT
        note: ShaderNodeObject in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 1023
          - 1046
        sha256: 02a420e91a72fd88643cde417b6aaab7ce01cdacee617beb7413992cef4c5214
        licence: MIT
        note: getConstNode in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 66
          - 93
        sha256: e6c8102934c0e5e58669055bb5389dd0c0bde9220a8800a0a71898b24370ba07
        licence: MIT
        note: assign in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 538
          - 589
        sha256: 82f83c44b4f1b4e8e2df1bfac117f553dc863dc441f38beda53ff47f35af2137
        licence: MIT
        note: layoutInputs in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 628
          - 676
        sha256: 5798d4b6f31bbe41a8afddf4f4f644ba73150b2ee5bc77201bf971691e0fdc39
        licence: MIT
        note: setupOutput in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/tsl/TSLCore.js
        lines:
          - 785
          - 830
        sha256: 55f2469709cee6cf0cdaf20a44cf6eeb226335e9ca985d8555977d879fd99222
        licence: MIT
        note: increaseUsage in TSLCore.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 3128
          - 3179
        sha256: 5b483ddf161b4478aa0c8ddd3291f4680b17b7675f56dd5c69f817bf489c6d62
        licence: MIT
        note: _getLayoutInputs in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 3190
          - 3222
        sha256: 3ce8c0bb76f5e8ee8409b78deb717efef3ca7087563e331b8bf44d5d71d7f39e
        licence: MIT
        note: _resolveLayoutDefaults in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 2916
          - 2970
        sha256: be1b37a3549aca975d69ad34020ddb500c405ea4039717d9e03d2f92b39c2bd1
        licence: MIT
        note: buildFunctionNode in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 2489
          - 2515
        sha256: 0d0e1d85894bd7f9d7448732aaffbc74bc8a0c63c16ed08604096288e42ffaf1
        licence: MIT
        note: getUniformFromNode in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 2322
          - 2358
        sha256: 4bd6d18a684ca22029c371ea00ac4039abcfe5fdbf52d553f383d33ac9d46ea0
        licence: MIT
        note: getDataFromNode in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 167
          - 167
        sha256: e84ae3cc094f06ff31c3c4d9cc0b70b434e0fc93862b6e20a81932d657119405
        licence: MIT
        note: _analyzeShaderStages in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 3956
          - 4012
        sha256: b3b5116766e62b5f22e1fd6211515b2b026d63c7aa987bc02e1a9d60f28d4e6e
        licence: MIT
        note: build in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/nodes/core/NodeBuilder.js
        lines:
          - 4089
          - 4132
        sha256: f77fc39aaf88c8e862451e2de0038ecd5b27f06cb285e596551cf9de7b6ec4b2
        licence: MIT
        note: format in NodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/materials/nodes/NodeMaterial.js
        lines:
          - 487
          - 516
        sha256: 9053515b1a81da4d6ac76b027c8e3768e22b2548846e7ff80eb4c1d37712d40a
        licence: MIT
        note: setup in NodeMaterial.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/materials/nodes/NodeMaterial.js
        lines:
          - 542
          - 566
        sha256: 2d9bd676feef3f000e96b8ff7e8a90e46009681416c3ae538e0c1ccb1249f861
        licence: MIT
        note: basicOutput in NodeMaterial.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/materials/nodes/NodeMaterial.js
        lines:
          - 600
          - 620
        sha256: e1537cb459329955b437a5c3b717ee14d5ae4a868bb15206f000a5a785bae6c6
        licence: MIT
        note: fragmentNode in NodeMaterial.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/materials/nodes/NodeMaterial.js
        lines:
          - 891
          - 935
        sha256: 8a662a29fe031d38b10f51badf3e61006bf2c587f7f20f94fe50dd0aea87b8ac
        licence: MIT
        note: alphaTestNode in NodeMaterial.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 62
          - 87
        sha256: 66209f21b8adaa8f1fbf232eb53dc0b67f99746598ce52b7689ea3882f6e8475
        licence: MIT
        note: wgslTypeLib in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 2570
          - 2598
        sha256: be5e934fd200422a98b5374590bfb3ca438afdac84af273689d605a5c48a4d65
        licence: MIT
        note: builtinClipSpace in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 2290
          - 2306
        sha256: cc730040bf59c84f022db8534a8875f5e108a21becc2934df5a22528dd321ad0
        licence: MIT
        note: samplerType in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 395
          - 427
        sha256: bb3491c3298142fec4c7ae3e8d5e9979191000d18c83193483633ee58b7a4e41
        licence: MIT
        note: _generateTextureSample in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 732
          - 751
        sha256: 6926c5bba3d22112c1a995e2062498db1498ce54afac6915e3578a1cb8567a5e
        licence: MIT
        note: generateTextureLoad in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgpu/nodes/WGSLNodeBuilder.js
        lines:
          - 877
          - 928
        sha256: 375a47d6403c1cc8cc06ca23437a971ffcf27f96035215342c289bfa1a3224ce
        licence: MIT
        note: generateTexture in WGSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgl-fallback/nodes/GLSLNodeBuilder.js
        lines:
          - 663
          - 679
        sha256: b75861568251f469036a0927215b27697a26a2c23de186f3975af63d7e372563
        licence: MIT
        note: generateTexture in GLSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgl-fallback/nodes/GLSLNodeBuilder.js
        lines:
          - 1163
          - 1200
        sha256: 1c168bcfb6a5b9d50d2cd086edbb9317f403f5d9337496d213dade2bd55e5102
        licence: MIT
        note: getStructs in GLSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgl-fallback/nodes/GLSLNodeBuilder.js
        lines:
          - 1666
          - 1725
        sha256: 90682a8eeece6428ac469fd35ad3a6124d0fedfb66c36afcc9ee2f68c4baedfa
        licence: MIT
        note: _getGLSLVertexCode in GLSLNodeBuilder.js
      - kind: code
        repo: mrdoob/three.js
        commit: 61de141e9c36721b1a339eb497f3b9f6a9d68bdb
        path: src/renderers/webgl-fallback/nodes/GLSLNodeBuilder.js
        lines:
          - 1774
          - 1825
        sha256: f69b839bc9e90adfed4d837e830129017fff49be882697ca2aab446cf7849d0c
        licence: MIT
        note: buildCode in GLSLNodeBuilder.js
  - id: rodzill4-material-maker
    variant: Material Maker generators
    repo: RodZill4/material-maker
    commit: 8ab66fa760e241a125cfcacf54a204778d349f51
    tech: GDScript / MMG
    licence: MIT
    summary: Each node holds a small shader template with dollar-prefixed names; the compiler turns every connected input into a generated function whose body is the source node's code, replaces names from the right-hand end of the template with parameter uniforms, texture coordinates and input calls, and caches code by the coordinate variant it was generated for.
    discovered_via:
      name: Blueprintbin
      url: https://blueprintbin.com
    references:
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 368
          - 394
        sha256: 870c4323a53ccc9c6c72520053d7b88f9c419196b93da29c860bf44afb951e47
        licence: MIT
        note: set_shader_model in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 486
          - 534
        sha256: 5099c20f54ba578e9d958115636433334bf94b0865dc136bef781685d57364fa
        licence: MIT
        note: generate_input_function in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 592
          - 639
        sha256: 775ce18e5a27af06427bb85ac0993cdd0d2f72a340573609f256a07ea68de7e3
        licence: MIT
        note: replace_input in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 641
          - 698
        sha256: 3382dd8fb2e94e0df3bbb6e87ab32c7e8dc8039a3b3fc73b636662f4661be18e
        licence: MIT
        note: replace_variables in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 726
          - 765
        sha256: 5e96c2476bac166807568e1a0aadd39201d8b3bf796644354617832501c44af3
        licence: MIT
        note: _get_shader_code in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_shader.gd
        lines:
          - 766
          - 792
        sha256: e5ded29b1abcea965a4721bf1e9cc0c8d0d6a22c364905e6ca416fcae037f9da
        licence: MIT
        note: use_alias in gen_shader.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 135
          - 189
        sha256: e0321dceaaf5e161b550f74be4a8353dca30a5dacc2aa73c57f5029898c12f5c
        licence: MIT
        note: ShaderCode in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 226
          - 232
        sha256: 5c7a6924a17f75f5dcc52b5e81ba2869d66d749b9a7df9c7cf2fc3da97ae5bf9
        licence: MIT
        note: get_default_generated_shader in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 302
          - 310
        sha256: 2241eb49299e27b169ea65ebe583411186a5d433919a77661f4b679b822356c1
        licence: MIT
        note: init_parameters in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 362
          - 377
        sha256: 281872ef77c2e1e9c6ce45761ac11fdbc13d0587489a30c483018e9bbcddb82a
        licence: MIT
        note: set_parameter in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 501
          - 546
        sha256: 4962f657080fc76a45ecaf6c8390646d206b1d0e83a9317500e3db70f9268cd6
        licence: MIT
        note: generate_output_shader in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_base.gd
        lines:
          - 584
          - 607
        sha256: 99dd73f08ada3aa381e3d63ace98c4c1ced7b129437c91de3dbb2dcbf9c92e48
        licence: MIT
        note: get_shader_code in gen_base.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_graph.gd
        lines:
          - 168
          - 185
        sha256: 65536fa85d1174f95ca6c81d7934a8db39ad4d1a08e034d940de66fecc48b626
        licence: MIT
        note: get_port_source in gen_graph.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_graph.gd
        lines:
          - 275
          - 296
        sha256: 8690988fee8b392c29c26d09a3eeac8d283028f0e6b29b51d7701805b699385b
        licence: MIT
        note: connect_children in gen_graph.gd
      - kind: code
        repo: RodZill4/material-maker
        commit: 8ab66fa760e241a125cfcacf54a204778d349f51
        path: addons/material_maker/engine/nodes/gen_graph.gd
        lines:
          - 368
          - 373
        sha256: 3d5dac2d7174f006b02e98736aab445287ee976eeea855c813ccd5e6e51d44be
        licence: MIT
        note: _get_shader_code in gen_graph.gd
related:
  - rendering.frame-graph
  - procedural.fractal-noise
  - procedural.worley-noise
  - rendering.sdf-sphere-tracing
  - rendering.triplanar-mapping
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-14
  review: unreviewed
  seed: blueprintbin-pointers
updated: 2026-12-14
leave_alone:
  - "Hand-written shaders already in use. Compiled graphs sit alongside them."
  - "The renderer's binding layout. Generated code uses the same uniforms and textures."
---

## Inputs and assumptions

A directed graph of nodes with typed inputs and outputs, parameters per node (numbers, colours, choices), and for each node type either a code template or a function that builds sub-nodes. A target shader language, a notion of shader stages, and an output node that stands for the material's colour or the vertex position.

## Reference mechanism

Two reference designs show the same core idea from different angles. In the first, a builder object compiles the graph for one render object. Its build method loops over a small list of stages: setup, in which nodes may create further nodes and return the node that stands for their output; analyze, in which the graph is traversed to count how often each value is used and to check it; and generate, in which each node returns a code string. Inside each stage it visits the shader stages in order (the fragment stage is analysed before the vertex stage, so the vertex code already knows which values the varyings must carry). Every node's results are stored in a per-node data object found by node and shader stage in a cache, with a separate cache for nodes that are global, so a node used by both vertex and fragment code does not mix their results. During the analyse stage a node that is a variable is only descended into the first time it is reached, because a use counter is increased each time it is read; during generation a node flagged as a variable is written as one declaration and referenced by name, while other nodes build their code in place inside the consumer. Functions that are not pure mark the surrounding statement as live so it is not discarded as dead code. The material class contributes the vertex and fragment output nodes, and the back-end builders for WGSL and GLSL turn types, textures and structs into text, finally combining them into the shader. In the second design, every node owns a template with names that begin with a dollar sign, a list of parameters and a list of inputs. To get a node's code for a texture coordinate, it first collects replacements: each numeric parameter becomes a uniform named from the node's instance id (or is pasted in as an expression when it is driven by a random or expression value), each colour a vec4 uniform, and a seed variable for nodes that use randomness. For each connected input it asks the source node for its code, which can recursively ask others, and emits a function named after the node and the input, taking the coordinate, a seed variation and a control vector, whose body is the source's code and whose return value is the source's output. The template's text is then rewritten by repeatedly finding the last dollar sign, reading the name (or a parenthesised expression) after it, replacing it from the table, and handling a trailing property such as .rgb or a parameter list for function-like replacements. Because the search starts from the end, replacements can themselves contain names without being processed twice. A context object records which coordinate variants of a node have already been emitted, so the same node reached with the same coordinate is not written again. Graph nesting is resolved by following connections from a port to the generator that ultimately drives it, going through sub-graph inputs and outputs.

## Data contract

Node: { type, inputs: [{ name, type }], params, template | build() }. Compile steps: setup() returns an output node; analyze(counts); generate(code). Per node, per shader stage: { value or propertyName, usage }. Template replacement table: name -> string | { code, hasParameters, hasSuffix }. Generated input function: type owner_input_name(coord, seedVariation, control) { source code; return source output; }.

## Implementation sequence

1. Represent every node as data: type, inputs, parameters and a template or builder.
2. Run a setup stage where nodes can expand into other nodes and resolve their outputs.
3. Run an analyse stage that counts uses of each node per shader stage.
4. In the generate stage declare one variable for each node flagged as a variable and build every other node's code in place.
5. For each connected input, emit a function whose body is the source node's generated code.
6. Substitute parameters as uniforms (so sliders do not recompile) and rewrite template names from the end of the text.
7. Remember which coordinate variants of a node were generated, and assemble the final shader per back end.

## Pitfalls and failure modes

Pasting a shared value into every consumer duplicates work and can change results if it has side effects or uses random numbers; count usage so a shared value is analysed and declared once. A cache keyed by node alone lets vertex-stage results leak into the fragment stage. Parameters baked into the code force a recompile on every slider move, so use uniforms and only inline when a value is driven by an expression. Template replacement from the left can rewrite text that came from an earlier replacement. Recursive graph nesting without a variant record regenerates the same subtree many times and can blow up compile time. Function-like replacements need their argument lists balanced, so parentheses must be matched explicitly.

## Performance notes

Compilation cost grows with the number of nodes and the number of coordinate variants, so caching generated code matters more than micro-optimising the string work. At run time the shader is as fast as hand-written code, apart from nodes that do not simplify (many small functions are usually inlined by the driver). No timings were measured for this card.

## Test vectors

A graph noise -> warp -> ramp where warp's input is also read by a mix node: the analyse stage counts two reads of the noise variable, so it is analysed once and the generated code declares it once and references it twice. Template 'return $a($uv * 2.0);' with replacements a = o1_input_a and uv = uv becomes 'return o1_input_a(uv * 2.0);'. A parameter named scale on node id 7 becomes the uniform p_o7_scale.

## Alternatives

Hand-written ubershaders with option flags are simpler but cannot combine arbitrary effects. Interpreting the graph per pixel on the CPU is flexible and very slow. Compiling to an intermediate representation (SPIR-V or a shader IR) allows optimisation across nodes at the cost of an extra compiler. Visual scripting systems reuse the same graph editor for gameplay logic instead of shaders.

## Credits

Technique discovered via Blueprintbin (blueprintbin.com). The source is the upstream code: mrdoob/three.js (MIT), RodZill4/material-maker (MIT), read at the pinned commits above. This card is the registry's own description of that code.
