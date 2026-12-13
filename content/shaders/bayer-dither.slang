/*---
id: shader.bayer-dither
title: Ordered dithering
summary: A smooth animated gradient reduced to four colours with a Bayer matrix.
techniques: [dithering, quantisation]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  An 8x8 Bayer matrix gives each pixel a threshold between 0 and 1 arranged so neighbouring thresholds are far apart. Adding that threshold before rounding a smooth value to a few levels turns banding into a fine, regular pattern that the eye blends back into a gradient. Here the matrix comes from a 2x2 formula applied at three scales rather than a lookup table.
---*/
float bayer2(float2 a) { a = floor(a); return frac(a.x * 0.5 + a.y * a.y * 0.75); }
float bayer8(float2 a) { return (bayer2(0.25 * a) * 0.25 + bayer2(0.5 * a)) * 0.25 + bayer2(a); }
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res;
    float g = 0.5 + 0.5 * sin(uv.x * 3.0 + time * 0.6) * cos(uv.y * 2.0 - time * 0.4);
    float q = floor(g * 3.0 + bayer8(floor(fragCoord / 2.0))) / 3.0;
    float3 col = lerp(float3(0.08, 0.06, 0.16), float3(0.98, 0.75, 0.45), q);
    return float4(col, 1.0);
}
