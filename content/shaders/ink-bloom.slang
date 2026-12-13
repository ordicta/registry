/*---
id: shader.ink-bloom
title: Ink bloom
summary: Ink spreading through water, built from warped noise and a growing mask.
techniques: [domain-warping, fbm, masks]
related: [procedural.fractal-noise]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A radius grows with time and is distorted by warped fbm, so the edge of the ink spreads unevenly with tendrils. Inside the edge the density is more fbm, giving darker veins. The loop restarts every few seconds. Domain warping is what keeps the edge organic rather than circular.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float tt = modf1(time, 8.0);
    float2 q = float2(fbm(uv * 2.0 + 1.3), fbm(uv * 2.0 + 7.1));
    float n = fbm(uv * 2.5 + 2.0 * q);
    float radius = tt * 0.18;
    float m = smoothstep(radius, radius - 0.15, length(uv) + (n - 0.5) * 0.8);
    float3 paper = float3(0.95, 0.93, 0.88);
    float3 ink = lerp(float3(0.1, 0.12, 0.35), float3(0.5, 0.1, 0.4), n);
    float3 col = lerp(paper, ink * (0.6 + 0.6 * n), m);
    return float4(col, 1.0);
}
