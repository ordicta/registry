/*---
id: shader.noise-flame
title: Noise flame
summary: A flickering flame made of upward-scrolling noise and a blackbody-style ramp.
techniques: [fbm, colour-ramps]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Noise scrolls upwards and is stretched vertically. It is subtracted from a teardrop-shaped falloff, so the flame thins and breaks up as it rises. The result is mapped through a ramp from deep red to orange to near-white, roughly the colours of hot gas as it gets hotter.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (fragCoord - float2(0.5 * res.x, 0.0)) / res.y;
    float2 q = float2(uv.x * 2.2, uv.y * 1.2 - time * 1.3);
    float n = fbm(q * 3.0);
    float shape = 1.0 - length(float2(uv.x * 3.0, (uv.y - 0.3) * 1.2));
    float f = saturate(shape * 1.4 - n * 0.9 + 0.2 - uv.y * 0.6);
    float3 col = float3(1.5 * f, 1.5 * f * f * f, f * f * f * f * f * f);
    col = saturate(col);
    return float4(col, 1.0);
}
