---
id: rendering.froxel-volumetric-fog
title: Froxel volumetric fog
summary: Light a coarse 3D grid shaped like the camera's view frustum, sum it front to back along each column, and fog every pixel with one 3D texture lookup, so shafts and shadows in haze work for any number of lights.
domain: rendering
tags:
  - volumetric-fog
  - froxels
  - participating-media
  - light-shafts
  - compute-shader
status: draft
diagram:
  file: froxel-volumetric-fog.svg
  alt: "Left, a top-down view of the camera's view frustum cut into a grid of froxels: columns follow the screen across, and depth slices get longer with distance because the slice depth is the fog length times a power of the slice coordinate. Sunlight comes in at an angle and a long wall casts a shadow band across the frustum, so the froxels inside the band get no light. One column is marked with the front-to-back walk that adds each slice's light, dimmed by the transmittance so far. Right, the passes Godot runs each frame."
demo:
  id: froxelfog
  animated: true
references:
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 224
      - 228
    sha256: c3373ee72605c75636f3b260e27178d99a5539433304fbc3a73b1f847a8cbf22
    licence: MIT
    note: get_depth_at_pos - the view distance of a depth slice is the fog length times the slice's 0-1 coordinate raised to the detail-spread power, so slices are thin near the camera and long far away.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 318
      - 323
    sha256: 15aad5e45e1897b2a418d59dba87b5afbe979cc21302f830d799e474b5242f63
    licence: MIT
    note: Froxel to view space - the same power curve on depth, then x and y scaled between the frustum's near and far widths at that depth.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 328
      - 362
    sha256: 05062ab291d54fb8fed7584f5588129cf361c589f91ce4b026ee964e1af21569
    licence: MIT
    note: Temporal reprojection - move the froxel into last frame's view; if it lands inside the old grid, fetch the old value to blend with and jitter this frame's sample point inside the froxel with a 16-entry Halton table.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 261
      - 264
    sha256: 1cdb5ac7ce9b2eaa089d8419a9d9921b7e112af4cca7a79208122eb9282a4238
    licence: MIT
    note: henyey_greenstein - the phase function that says how much light scatters towards the viewer for a given angle; g above zero favours forward scattering.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 432
      - 439
    sha256: aa60201df0d48526bcdf51ac28a68608e4c0ae0e799950ec337435584f2e64a2
    licence: MIT
    note: Directional light per froxel - a soft shadow term from the cascade's depth (an exponential of how far behind the occluder the froxel is), faded out with distance, times the light's colour, energy and the phase function.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 802
      - 813
    sha256: d0e8e747ea9ea26c47474e424798bb3c2c3ef2314e151d05ef548dba4f8d8e78
    licence: MIT
    note: Store the froxel - in-scattered light times scattering plus emission in rgb and density in alpha, blended with the reprojected value, with NaN and infinity guards and a clamp to the half-float range.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/environment/volumetric_fog_process.glsl
    lines:
      - 833
      - 852
    sha256: c60bd42d1cfabc7073d0df0b3a53c5735d54907b6e85ec32f237c0d2d441c78b
    licence: MIT
    note: The front-to-back walk - one thread per screen column steps through the slices, computes transmittance exp(-distance x density) for each, adds the slice's light integrated over its length and dimmed by the transmittance so far, and writes the running totals into a second 3D texture.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/forward_clustered/scene_forward_clustered.glsl
    lines:
      - 1056
      - 1065
    sha256: 7b5ff3985f50943aed87ef6fb48c3d3b2a09a60dd2e38ee59cdf56072bc3f94e
    licence: MIT
    note: volumetric_fog_process - a surface maps its screen position and distance into the fog texture's coordinates (with a power curve on depth) and takes one filtered 3D sample.
  - kind: code
    repo: godotengine/godot
    commit: 2940f7956aa0a23e7486bacfb6182b2b65f6825a
    path: servers/rendering/renderer_rd/shaders/forward_clustered/scene_forward_clustered.glsl
    lines:
      - 1503
      - 1517
    sha256: 5eba3760eadf2c5ba484340ca3c755aff5c8b0c25c86907059677e910a84c857
    licence: MIT
    note: Applying it - the sampled alpha is the transmittance to the surface and rgb the light gathered on the way, combined with the ordinary distance fog by multiplying transmittances and adding light.
  - kind: doc
    title: Godot documentation, Volumetric fog and fog volumes
    url: https://docs.godotengine.org/en/stable/tutorials/3d/volumetric_fog.html
  - kind: doc
    title: Bart Wronski, publications (Volumetric fog, SIGGRAPH 2014 Advances in Real-Time Rendering)
    url: https://bartwronski.com/publications/
  - kind: doc
    title: Bart Wronski, My upcoming GDC 2014 presentation (Assassin's Creed IV, volumetric fog cost)
    url: https://bartwronski.com/2014/03/09/my-upcoming-gdc-2014-presentation/
related:
  - rendering.exponential-height-fog
  - rendering.screen-space-god-rays
  - rendering.clustered-light-culling
  - rendering.cascaded-shadow-maps
  - rendering.temporal-antialiasing
  - atmosphere.sky-atmosphere-luts
provenance:
  author: agent
  agent: Ordicta Agent
  written: 2026-12-15
  review: unreviewed
  seed: open-source-survey-2026-12-13
updated: 2026-12-15
---

## Inputs and assumptions

Fog that only depends on distance cannot show light shafts, shadows falling through haze, or a lamp glowing in mist. Volumetric fog models the air as a participating medium: every bit of it absorbs some light and scatters some of the light that reaches it towards the camera. Doing that per pixel by marching rays is expensive, so this technique does the work once in a low-resolution 3D grid that matches the view frustum. Each cell is a "froxel" (frustum voxel): a column of screen pixels cut into depth slices. Inputs: the camera's projection, a fog length (how far the grid reaches), a slice count and a spread exponent, the lights with their shadow maps, a base density, scattering colour and emission, optional fog volumes that add local density, and a phase parameter g. The assumption is that fog varies slowly, so a grid around 1/8 of screen resolution with 64 to 128 slices is enough.

## Reference mechanism

Wronski's 2014 SIGGRAPH talk describes the idea as shipped in Assassin's Creed IV: compute shaders estimate density and lighting in small volume textures, a second pass solves the scattering along depth, and the result is applied with one 3D texture read per pixel. Godot 4's volumetric fog follows the same plan. A density pass gathers fog volumes into the grid. The main pass works out each froxel's position: x and y in screen space, depth from the slice coordinate raised to a "detail spread" power and scaled by the fog length, so near slices are thin and far ones long. It adds base and volume density, then light from the directional lights (using the shadow cascades and a soft exponential shadow term), from omni, spot and area lights found through the clustered light lists, and from ambient and sky light. Each light is weighted by the Henyey-Greenstein phase function, which with g > 0 sends more light forwards, so haze glows when you look towards the sun. With temporal reprojection on, the froxel is moved into last frame's view, the old value is fetched, the sample point is jittered within the froxel using a Halton sequence, and the two are blended. Optional passes blur the grid with a 7-tap Gaussian per axis. The integration pass runs one thread per screen column and walks the slices front to back. For each slice it takes the length of the slice, the transmittance exp(-length x density) (Beer-Lambert law), adds the slice's light integrated over its length and multiplied by the transmittance accumulated so far, and writes both running totals. When shading, a surface converts its screen position and distance into the grid's coordinates, samples the result with trilinear filtering, multiplies its own colour by the transmittance and adds the gathered light.

## Data contract

Two 3D textures of RGBA16F at the grid size: the lit density (rgb = scattered light plus emission, a = density) and the integrated fog (rgb = light gathered from the camera to the end of this slice, a = transmittance to there). Per frame: inverse projection data, fog length, spread exponent, slice count, the transform to last frame's view, the frame's jitter index, the blend amount, light lists and shadow maps. Per pixel: screen UV and view distance; output colour = surface x a + rgb.

## Implementation sequence

1. Pick the grid: width and height from screen size divided by a tile size, depth slice count, fog length, spread.
2. Density pass: clear, then write density, scattering colour and emission from global settings and fog volumes.
3. Light pass per froxel: position from the slice curve, light from each light with its shadow test and phase weight, ambient from sky.
4. Optionally reproject: transform to last frame, fetch, jitter this frame's sample, blend.
5. Optionally blur along x, y and z.
6. Integration pass: one thread per column, front to back, Beer-Lambert per slice, store running light and transmittance.
7. In the material or a full-screen pass: map (UV, distance) to the grid, one trilinear sample, surface x T + L.
8. Transparent objects sample the same texture at their own depth.

## Pitfalls and failure modes

Shadow maps and density sampled at a coarse grid give aliasing and flicker; jitter plus reprojection hides it but smears fast-moving lights (Godot's documentation warns about ghosting and offers a blend amount). A long fog length with few slices makes thin shafts disappear; raise the spread so slices bunch near the camera. Thin bright objects leak light into the froxel in front of them, which shows as halos at silhouettes. Very dense fog needs the light term integrated over the slice, as Godot does with (L - L T) / density, rather than added as a point sample, or energy depends on slice length. Guard against NaN and infinity: one bad froxel poisons every slice behind it. Density of exactly zero divides by zero in the integration; clamp it. The grid does not see geometry, so fog can appear to come through thin walls if the shadow map does not cover them.

## Performance notes

The work scales with grid cells times lights, not with screen pixels, which is the reason for the technique. Wronski's GDC 2014 preview post gives a fixed cost of about 1.1 ms on PlayStation 4 and Xbox One for the whole effect, including shadow map downsampling and the full-screen apply pass. No timings were taken for this card. Godot exposes the grid size and slice count as project settings so cost can be traded for detail; the integration pass is a cheap 2D dispatch that loops over depth.

## Test vectors

JavaScript, run on 15 Dec 2026, using the formulas in the cited lines. Henyey-Greenstein with g = 0 gives 1 / (4 pi) = 0.0796 in every direction; with g = 0.5 it gives 0.4775 forwards (cos = 1), 0.0427 sideways (cos = 0) and 0.0177 backwards (cos = -1). Slice depths with 64 slices, spread 2 and length 64 m: slice 0 centre 0.0039 m, slice 31 centre 15.50 m, slice 63 centre 63.00 m. Integrating uniform fog (density 0.1, in-scattered light 1, so slice light = 0.1) over those 64 slices gives transmittance 0.0018, matching exp(-0.1 x 63.0039), and gathered light 0.9982 = 1 - T. With density 0.02: T = 0.2836 and gathered light 0.7164.

## Alternatives

Exponential height fog: analytic, no shafts or shadows, very cheap (see that card). Screen-space god rays: a radial blur from the sun's screen position; cheap but only works when the light is on screen. Per-pixel ray marching against the shadow map at reduced resolution with bilateral upsampling: sharper shafts, cost grows with resolution. Frostbite's unified approach (Hillaire, SIGGRAPH 2015) builds on froxels with physically based parameters, particles voxelised into the extinction volume and volumetric shadow maps. Ray-marched volumetric clouds handle large-scale media with their own data.
