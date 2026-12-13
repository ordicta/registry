/*---
id: shader.plasma
title: Classic plasma
summary: Overlapping sine fields make the old-school demoscene plasma.
techniques: [sine-fields, palettes]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Four sine waves run across the screen in different directions, one of them radial. Their sum changes smoothly everywhere, and feeding it into a cosine palette turns those gentle slopes into bands of colour. Nothing is stored; every pixel is computed from its position and the time.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y * 4.0;
    float v = sin(uv.x + time) + sin(uv.y * 0.8 + time * 1.3) + sin((uv.x + uv.y) * 0.7 + time * 0.7);
    float2 c = uv - float2(2.0 + sin(time * 0.5) * 2.0, 2.0 + cos(time * 0.3) * 2.0);
    v += sin(length(c) * 2.0 - time);
    float3 col = palette(v * 0.25, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 0.7, 0.4), float3(0.0, 0.15, 0.20));
    return float4(col, 1.0);
}
