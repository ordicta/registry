/*---
id: shader.flow-streaks
title: Flow-field streaks
summary: Streaks traced along a slowly turning noise flow field.
techniques: [flow-fields, fbm]
related: [procedural.fractal-noise]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Noise gives an angle at every point, which defines a direction of flow. Each pixel takes a few short steps backwards along that flow and collects a striped pattern as it goes, so the stripes stretch into streaks that follow the field. Slowly changing the noise with time makes the streaks turn and swirl.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 2.0;
    float acc = 0.0;
    for (int i = 0; i < 12; i++) {
        float a = fbm(p * 1.5 + float2(0.0, time * 0.05)) * TAU * 2.0;
        p -= float2(cos(a), sin(a)) * 0.012;
        acc += 0.5 + 0.5 * sin(hash21(floor(p * 60.0)) * TAU + time);
    }
    acc /= 12.0;
    float3 col = palette(acc * 0.8 + fbm(p) * 0.4, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.10, 0.20)) * (0.4 + acc);
    return float4(col, 1.0);
}
