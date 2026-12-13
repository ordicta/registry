/*---
id: shader.domain-warp-marble
title: Domain-warped marble
summary: Noise fed back into its own coordinates gives swirling marble.
techniques: [domain-warping, fbm, palettes]
related: [procedural.fractal-noise]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Fractal noise (fbm) is summed octaves of value noise. Domain warping evaluates fbm at a position that has itself been pushed by two more fbm lookups, q and r. Each layer bends the next, which turns plain cloudy noise into folded, marbled bands. The warp vectors also drive the colour mix, so colour follows the folds.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 3.0;
    float2 q = float2(fbm(p + float2(0.0, 0.0) + 0.05 * time), fbm(p + float2(5.2, 1.3)));
    float2 r = float2(fbm(p + 4.0 * q + float2(1.7, 9.2) + 0.12 * time), fbm(p + 4.0 * q + float2(8.3, 2.8) + 0.10 * time));
    float f = fbm(p + 4.0 * r);
    float3 col = lerp(float3(0.10, 0.12, 0.30), float3(0.85, 0.55, 0.35), saturate(f * f * 3.0));
    col = lerp(col, float3(0.05, 0.25, 0.30), saturate(length(q)));
    col = lerp(col, float3(0.95, 0.92, 0.85), saturate(r.x * r.x));
    return float4(col * (f * f * f + 0.6 * f * f + 0.5 * f) * 1.6, 1.0);
}
