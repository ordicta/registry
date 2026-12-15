---
id: rendering.deferred-shading
title: Deferred shading with a packed G-buffer
summary: Draw the scene once to store each pixel's surface properties (colour, roughness, normal, material values) in a G-buffer, then light every pixel in a full-screen pass, so many lights stay cheap however many objects overlap.
domain: rendering
tags:
  - deferred
  - g-buffer
  - lighting
  - packing
  - pbr
status: draft
diagram:
  file: deferred-shading.svg
  alt: "Left, a small scene of three spheres. Arrows lead from it to four tiles that make up the G-buffer: base colour with roughness, emissive light, material properties (reflectance, metallic, occlusion) and an encoded normal with flags, plus a depth tile. Another arrow leads from all tiles into a lighting pass box with several light icons, and from there to the final lit image. Right, the steps Bevy follows: pack 32 bits per channel in a four-channel integer texture, rebuild position from depth, light each pixel once."
demo:
  id: deferred
  animated: true
references:
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_pbr/src/deferred/functions.wesl
    lines:
      - 21
      - 84
    sha256: f12d8fdf43a962047d27acbfe4d0dd1af3c4f9d18bb2cb73108f538577c92be0
    licence: MIT OR Apache-2.0
    note: Writing the G-buffer - one 4 x 32-bit integer texel per pixel - sRGB base colour plus roughness in four bytes, emissive as RGB9E5, reflectance, metallic, occlusion and clearcoat in four bytes (WebGL2 fits depth there instead), and a 24-bit octahedral normal with 8 bits of flags.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_pbr/src/deferred/functions.wesl
    lines:
      - 87
      - 136
    sha256: d0a988fd0a6dead23504ff27a8f68165fafbd152801273ce11b2b94b6023c5ef
    licence: MIT OR Apache-2.0
    note: Reading it back - unpack each channel, undo the sRGB curve on base colour, decode the octahedral normal, and rebuild the world position from the pixel's screen position and depth through the inverse view-projection; the view direction follows from that position.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_pbr/src/deferred/deferred_lighting.wesl
    lines:
      - 39
      - 46
    sha256: 7fd0744c29ed86b62f5d777083795b491676f8442dada75db72fd6bd4070a00d
    licence: MIT OR Apache-2.0
    note: The lighting pass draws one full-screen triangle from three vertex indices and sets its depth to the lighting pass id divided by 255, which lets the renderer pick which lighting shader runs on which pixels.
  - kind: code
    repo: bevyengine/bevy
    commit: a4caf9f0a0975d18427011840ffe9dd5792e4459
    path: crates/bevy_pbr/src/deferred/deferred_lighting.wesl
    lines:
      - 49
      - 78
    sha256: 803fec5e82de5b7fb467bd753788459d1b68ce3b0b94c7326625618f130c2cc1
    licence: MIT OR Apache-2.0
    note: Per pixel - load the G-buffer texel, rebuild the surface, fold in screen-space ambient occlusion if enabled, then run the same physically based lighting function the forward path uses; unlit materials skip lighting.
  - kind: doc
    title: Saito and Takahashi, Comprehensible rendering of 3-D shapes (SIGGRAPH 1990), which introduced the G-buffer
    url: https://doi.org/10.1145/97880.97901
  - kind: doc
    title: Bevy example, deferred rendering
    url: https://bevy.org/examples/3d-rendering/deferred-rendering/
related:
  - rendering.visibility-buffer
  - rendering.octahedral-normal-encoding
  - rendering.clustered-light-culling
  - rendering.pbr-brdf
  - rendering.screen-space-ambient-occlusion
  - rendering.weighted-blended-oit
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

In plain forward rendering each object is shaded while it is drawn, and every light that touches it is evaluated in that same shader. With many lights and many overlapping objects, work is wasted on pixels that are later covered, and the number of shader combinations grows. Deferred shading splits the job. A geometry pass draws all opaque objects and writes, for every pixel, only the facts lighting needs: base colour, roughness, metalness, normal and so on. This set of screen-sized buffers is called the G-buffer (geometry buffer), an idea from Saito and Takahashi in 1990. A lighting pass then reads those facts once per pixel and adds up the lights. Inputs: opaque meshes with physically based materials, a depth buffer, a camera, and a list of lights. Assumptions: all lit surfaces fit one shared material model, and transparent objects are drawn later with a forward pass.

## Reference mechanism

Bevy packs its G-buffer into a single texture with four 32-bit unsigned integer channels, so one texel carries 128 bits per pixel. Channel one holds base colour in gamma-encoded (sRGB) form plus perceptual roughness, each squeezed into 8 bits; storing colour gamma-encoded keeps more precision in dark shades. Channel two holds emissive light as RGB9E5, three 9-bit values that share one 5-bit exponent, which keeps a wide brightness range in 32 bits. For unlit materials Bevy puts the colour itself in this emissive slot, and baked lightmap light is pre-multiplied by the diffuse colour and added there too, so it matches the forward path. Channel three holds reflectance, metallic, ambient occlusion and a byte with clearcoat strength and clearcoat roughness. On WebGL2 Bevy squeezes that channel harder so depth fits as well: three 4-bit values plus 20 bits of depth, with no clearcoat. Channel four holds the normal, folded onto an octahedron and stored in 24 bits, plus 8 bits of mesh and material flags.

The lighting pass draws one triangle that covers the screen, built from the vertex index alone, with no vertex buffer. Its depth is set to a small lighting pass id divided by 255. Bevy copies each pixel's material lighting id into a depth texture beforehand, so this depth value lets the depth test choose which lighting shader handles which pixels. In the fragment shader, the pixel loads its G-buffer texel, unpacks every value, decodes the normal, and rebuilds the world position from the screen position and the stored depth using the inverse of the camera's projection. With position and normal known, it computes the view direction, folds in screen-space ambient occlusion when that feature is on (also estimating specular occlusion from it), and calls the same lighting function forward rendering uses. A shared post-lighting step then runs, as it does for forward-shaded pixels.

## Data contract

G-buffer per pixel (Bevy): 4 x 32-bit unsigned integers, laid out as above, plus a depth buffer and optionally a normal and a motion vector prepass. Inputs to the lighting pass: the G-buffer, depth, view and projection matrices, light lists and shadow maps. Output: lit HDR colour for every opaque pixel. Guarantees: each opaque pixel is lit exactly once per lighting shader, whatever the number of overlapping objects; any value the lighting needs must exist in the G-buffer, because the original material is no longer available.

## Implementation sequence

1. Create the G-buffer target (Bevy: one RGBA32Uint texture) and a depth buffer at screen size.
2. Geometry pass: for each opaque mesh, evaluate the material and pack its values into the target. Write depth.
3. Optional screen-space passes that only need depth and normals (ambient occlusion, contact shadows) run here.
4. Lighting pass: draw a full-screen triangle; per pixel, unpack, rebuild position from depth and the inverse view-projection, and sum the lights (often restricted to the lights in the pixel's tile or cluster).
5. Draw transparent and special materials with forward shading on top, reading the same depth.
6. Continue with post-processing.

## Pitfalls and failure modes

Transparent surfaces cannot share one G-buffer pixel with what is behind them, so they need a forward pass. Hardware multisample anti-aliasing is costly with deferred targets, which is why deferred renderers usually pair with post-process or temporal anti-aliasing. Every material feature takes bits: Bevy stores reflectance and occlusion as single grey values and drops coloured specular. Packing to 8 bits can band smooth gradients in roughness or colour. Reconstructing position from depth is sensitive to depth precision far away. Materials with unusual lighting need a separate lighting shader, which Bevy handles with the per-pixel lighting id. Emissive light stored in the G-buffer must use the same exposure scaling as the forward path, as the lightmap code does.

## Performance notes

The geometry pass writes 16 bytes per pixel plus depth, and the lighting pass reads them back, so memory bandwidth is the main cost, especially on mobile tile-based GPUs. In exchange, overdraw only repeats the cheap packing work, and lights cost per lit pixel rather than per object. Packing into one integer texture keeps it to a single render target. No timings were taken for this card.

## Test vectors

Worked from the packing rules. A base colour of linear 0.5 grey is stored gamma-encoded as 0.5 to the power 1/2.2, about 0.73, which is byte 186 of 255; reading it back gives 186/255 raised to 2.2, about 0.50. A perceptual roughness of 1.0 is stored as byte 255 in the alpha byte of channel one. Clearcoat 1.0 with clearcoat roughness 0.5 packs as 15 + (15 x 16) = 255 in the last byte of channel three.

## Alternatives

Forward rendering with tiled or clustered light lists keeps materials flexible and supports anti-aliasing and transparency directly, and is the usual choice on mobile. A visibility buffer stores only triangle and instance ids per pixel and fetches material data in the shading pass, which saves bandwidth with very dense geometry. Light pre-pass (deferred lighting) stores only normal and roughness, accumulates lights, then redraws the scene to apply materials.
