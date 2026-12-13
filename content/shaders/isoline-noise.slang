/*---
id: shader.isoline-noise
title: Contour map
summary: Animated noise drawn as glowing contour lines like a topographic map.
techniques: [isolines, fbm, antialiasing]
related: [terrain.particle-hydraulic-erosion, procedural.fractal-noise]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  The noise value is treated as height. Taking frac of height times a count gives a sawtooth that wraps at every contour level; measuring its distance to the wrap point, divided by fwidth so the width stays one pixel, draws even contour lines at any zoom. Every fifth line is thicker, as on real maps.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 2.5;
    float h = fbm(p + float2(time * 0.04, time * 0.02));
    float v = h * 30.0;
    float w = fwidth(v);
    float line = 1.0 - smoothstep(0.0, w * 1.2, abs(frac(v) - 0.5) * 2.0 - 1.0 + w * 2.0);
    float major = 1.0 - smoothstep(0.0, w * 2.0, abs(frac(v / 5.0) - 0.5) * 10.0 - 5.0 + w * 3.0);
    float3 base = lerp(float3(0.05, 0.08, 0.1), float3(0.12, 0.2, 0.18), h);
    float3 col = base + float3(0.4, 0.9, 0.7) * saturate(line * 0.5 + major);
    return float4(col, 1.0);
}
