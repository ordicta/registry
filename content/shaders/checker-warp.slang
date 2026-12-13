/*---
id: shader.checker-warp
title: Warped checkerboard
summary: A checkerboard bent by a travelling lens.
techniques: [uv-distortion, antialiasing]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A moving lens pushes texture coordinates away from its centre, scaled by a smooth falloff. The checkerboard is drawn on the bent coordinates, so straight edges bulge around the lens. The checker edges use fwidth, the per-pixel rate of change, to blend across exactly one pixel and avoid jagged steps.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float2 lc = 0.6 * float2(sin(time * 0.7), cos(time * 0.5));
    float2 d = uv - lc;
    uv += d * 0.6 * exp(-dot(d, d) * 6.0);
    float2 g = uv * 6.0;
    float s = sin(g.x * PI) * sin(g.y * PI);
    float w = fwidth(s);
    float c = smoothstep(-w, w, s);
    float3 col = lerp(float3(0.1, 0.1, 0.15), float3(0.95, 0.9, 0.8), c);
    col *= 1.0 - 0.3 * exp(-dot(d, d) * 6.0);
    return float4(col, 1.0);
}
