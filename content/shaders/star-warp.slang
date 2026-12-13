/*---
id: shader.star-warp
title: Star warp
summary: Stars streaking past as the camera speeds forward.
techniques: [particle-layers, hashing, perspective]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Stars live in layers at different depths. Each layer is a grid of cells in screen space, scaled by its depth so that as depth decreases the stars spread out from the centre and grow, as with a forward-moving camera. Layers cycle from far to near forever, and brightness fades in at the far end so nothing pops.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float3 col = float3(0.0, 0.0, 0.0);
    for (int i = 0; i < 6; i++) {
        float depth = frac(float(i) / 6.0 - time * 0.12);
        float scale = lerp(16.0, 0.6, depth);
        float fade = depth * smoothstep(1.0, 0.9, depth);
        float2 p = uv * scale + float(i) * 37.0;
        float2 ip = floor(p), fp = frac(p) - 0.5;
        float2 o = (hash22(ip) - 0.5) * 0.7;
        float d = length(fp - o);
        float star = 0.02 / (d + 0.02) * step(0.7, hash21(ip + 3.0));
        col += star * fade * lerp(float3(0.6, 0.7, 1.0), float3(1.0, 0.85, 0.7), hash21(ip));
    }
    return float4(gammaOut(tonemap(col)), 1.0);
}
