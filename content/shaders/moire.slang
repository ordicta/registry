/*---
id: shader.moire
title: Moiré lines
summary: Two rotating line grids interfere into large moving patterns.
techniques: [interference, antialiasing]
related: [rendering.temporal-antialiasing]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Two sets of fine stripes are rotated slightly against each other and multiplied. Neither has large features, but their product shows broad bands, the moiré pattern, which move quickly as the angle changes. The stripes are antialiased with fwidth so the pattern comes from the geometry, not from pixel aliasing.
---*/
float stripes(float2 p, float a) { float x = rot(p, a).x * 40.0; float w = fwidth(x); return smoothstep(-w, w, sin(x * PI) ); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float s = stripes(uv, 0.0) * stripes(uv + float2(sin(time * 0.3) * 0.1, 0.0), 0.05 + 0.03 * sin(time * 0.2));
    float3 col = lerp(float3(0.05, 0.05, 0.08), float3(0.9, 0.85, 0.75), s);
    return float4(col, 1.0);
}
