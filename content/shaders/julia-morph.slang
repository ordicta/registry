/*---
id: shader.julia-morph
title: Morphing Julia set
summary: A Julia set whose constant orbits a circle, so the fractal keeps changing shape.
techniques: [fractals, escape-time]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  A Julia set uses the same z squared plus c loop as the Mandelbrot set, but c is fixed for the whole image and z starts at the pixel. Moving c slowly around a circle near the Mandelbrot boundary makes the Julia set morph between connected shapes and dust. Colour comes from a smoothed escape count.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 z = (2.0 * fragCoord - res) / res.y * 1.3;
    float2 c = 0.7885 * float2(cos(time * 0.2), sin(time * 0.2));
    float n = 0.0; float esc = 0.0;
    for (int i = 0; i < 120; i++) { z = float2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c; if (dot(z, z) > 64.0) { esc = 1.0; break; } n += 1.0; }
    float sn = n - log2(log2(dot(z, z)));
    float3 col = esc > 0.5 ? palette(sn * 0.04 + 0.5, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 0.5), float3(0.8, 0.9, 0.3)) * saturate(sn * 0.1) : float3(0.02, 0.0, 0.05);
    return float4(col, 1.0);
}
