/*---
id: shader.lava-lamp
title: Lava lamp blobs
summary: Two-dimensional metaballs rising and merging.
techniques: [metaballs, implicit-surfaces]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Each blob contributes a field value that falls off with the square of distance. The fields are summed and a threshold draws the surface, so blobs that come close merge smoothly and split again. The blobs move up and down on slow sine paths at different speeds.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float f = 0.0;
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float2 c = float2(sin(fi * 2.1) * 0.6, sin(time * (0.3 + fi * 0.07) + fi) * 0.8);
        float r = 0.12 + 0.05 * sin(fi * 1.7);
        f += r * r / dot(uv - c, uv - c);
    }
    float3 bg = lerp(float3(0.2, 0.02, 0.1), float3(0.05, 0.0, 0.15), fragCoord.y / res.y);
    float3 blob = lerp(float3(1.0, 0.35, 0.1), float3(1.0, 0.8, 0.2), saturate(f - 1.0));
    float3 col = lerp(bg, blob, smoothstep(0.95, 1.05, f));
    col += float3(0.6, 0.15, 0.05) * smoothstep(0.4, 1.0, f) * 0.3;
    return float4(col, 1.0);
}
