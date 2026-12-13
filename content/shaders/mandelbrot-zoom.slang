/*---
id: shader.mandelbrot-zoom
title: Mandelbrot zoom
summary: A slow zoom into the Mandelbrot set with smooth colouring.
techniques: [fractals, escape-time, smooth-colouring]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  For each pixel, z starts at zero and is repeatedly squared and added to the pixel's complex number c. Points whose z never escapes are in the set and drawn black. For the rest, the number of steps before escape, smoothed with a log term so bands do not show, picks a palette colour. The zoom scales c exponentially with time towards a point on the boundary.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float zoom = exp(-modf1(time * 0.25, 9.0));
    float2 c = float2(-0.743643887, 0.131825904) + uv * zoom * 1.2;
    float2 z = float2(0.0, 0.0); float n = 0.0; float esc = 0.0;
    for (int i = 0; i < 200; i++) { z = float2(z.x * z.x - z.y * z.y, 2.0 * z.x * z.y) + c; if (dot(z, z) > 256.0) { esc = 1.0; break; } n += 1.0; }
    float sn = n - log2(log2(dot(z, z))) + 4.0;
    float3 col = esc > 0.5 ? palette(sn * 0.02, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.1, 0.2)) : float3(0.0, 0.0, 0.0);
    return float4(col, 1.0);
}
