/*---
id: shader.ripple-interference
title: Ripple interference
summary: Three point sources send out waves that add and cancel.
techniques: [wave-superposition]
related: [water.fft-ocean]
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  Each source emits a circular wave: a sine of distance minus time, fading with distance. The three waves are simply added. Where crests meet, the sum doubles; where a crest meets a trough, it cancels. That superposition is the same principle behind summing many waves in an ocean spectrum, at a tiny scale.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y;
    float h = 0.0;
    for (int i = 0; i < 3; i++) {
        float a = float(i) * TAU / 3.0 + time * 0.1;
        float2 s = 0.6 * float2(cos(a), sin(a));
        float d = length(uv - s);
        h += sin(d * 30.0 - time * 4.0) / (1.0 + d * 4.0);
    }
    float3 col = lerp(float3(0.02, 0.1, 0.2), float3(0.4, 0.85, 1.0), saturate(h * 0.5 + 0.5));
    col += pow(saturate(h), 4.0) * 0.5;
    return float4(col, 1.0);
}
