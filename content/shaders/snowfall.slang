/*---
id: shader.snowfall
title: Parallax snowfall
summary: Layers of snow falling at different depths over a night scene.
techniques: [particle-layers, hashing, parallax]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Each layer is a grid of cells; a hash of the cell picks whether it holds a flake and where. Moving each layer down at a different speed, with nearer layers bigger, faster and swaying more, creates parallax depth without storing any particles. Six layers are summed over a dark gradient.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y;
    float3 col = lerp(float3(0.02, 0.03, 0.08), float3(0.12, 0.15, 0.25), fragCoord.y / res.y);
    for (int l = 0; l < 6; l++) {
        float fl = float(l); float scale = 4.0 + fl * 3.0;
        float2 p = uv * scale + float2(sin(time * 0.3 + fl) * 0.5, time * (1.2 - fl * 0.12));
        float2 ip = floor(p), fp = frac(p) - 0.5;
        float h = hash21(ip + fl * 13.0);
        float2 o = (hash22(ip + fl * 7.0) - 0.5) * 0.6;
        float size = 0.06 + 0.06 * (1.0 - fl / 6.0);
        col += step(0.6, h) * smoothstep(size, size * 0.3, length(fp - o)) * (1.0 - fl * 0.12);
    }
    return float4(col, 1.0);
}
