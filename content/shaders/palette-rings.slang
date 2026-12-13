/*---
id: shader.palette-rings
title: Palette rings
summary: Concentric rings coloured by a cosine palette that drifts outwards.
techniques: [palettes, polar-coordinates]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A cosine palette maps one number to a colour with four RGB vectors: offset, amplitude, frequency and phase. Here the number is distance from the centre minus time, so bands of colour flow outwards. A second sine on the same distance darkens every other ring.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float d = length(uv);
    float3 col = rainbow(d * 0.8 - time * 0.15);
    col *= 0.75 + 0.25 * sin(18.0 * d - time * 3.0);
    col *= smoothstep(1.8, 0.2, d);
    return float4(col, 1.0);
}
