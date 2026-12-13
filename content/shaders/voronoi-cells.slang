/*---
id: shader.voronoi-cells
title: Voronoi cells
summary: Moving seed points split the plane into glowing cells with dark borders.
techniques: [voronoi, cellular-noise]
related: [procedural.noise-simplex]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Space is cut into a grid and each cell holds one jittered seed point that orbits over time. For every pixel the shader checks the 3x3 neighbouring cells and keeps the nearest and second-nearest seeds. The nearest seed picks the cell colour; the gap between the two distances is small near borders, which draws the dark edges.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 6.0;
    float2 ip = floor(p), fp = frac(p);
    float d1 = 8.0, d2 = 8.0; float2 id = float2(0.0, 0.0);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        float2 g = float2(float(i), float(j));
        float2 o = 0.5 + 0.4 * sin(time * 0.8 + TAU * hash22(ip + g));
        float d = length(g + o - fp);
        if (d < d1) { d2 = d1; d1 = d; id = ip + g; } else if (d < d2) { d2 = d; }
    }
    float3 col = rainbow(hash21(id) * 0.7 + 0.1) * (0.55 + 0.45 * (1.0 - d1));
    col *= smoothstep(0.02, 0.08, d2 - d1);
    return float4(col, 1.0);
}
