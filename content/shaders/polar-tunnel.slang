/*---
id: shader.polar-tunnel
title: Polar tunnel
summary: Flying down an endless striped tunnel using polar coordinates.
techniques: [polar-coordinates, texture-mapping]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Convert each pixel to angle and distance from the centre. One over the distance acts as depth down a cylinder, and the angle wraps around its wall. Adding time to the depth moves the camera forward. A checker made from both coordinates textures the wall, and multiplying by the distance fades the far end to black.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    uv = rot(uv, time * 0.2);
    float r = length(uv), a = atan2(uv.y, uv.x);
    float z = 0.4 / r + time * 0.8;
    float u = a / TAU * 8.0;
    float chk = step(0.5, frac(z)) * 2.0 - 1.0;
    chk *= step(0.5, frac(u)) * 2.0 - 1.0;
    float3 col = rainbow(z * 0.1) * (0.6 + 0.4 * chk);
    col *= smoothstep(0.0, 0.6, r);
    return float4(col, 1.0);
}
