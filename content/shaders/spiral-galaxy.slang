/*---
id: shader.spiral-galaxy
title: Spiral galaxy
summary: Logarithmic spiral arms with dust, a bright core and stars.
techniques: [polar-coordinates, fbm, log-spirals]
related: []
animated: true
licence: MIT
credit:
  author: Ordicta
  source: original
note: |
  In polar coordinates a logarithmic spiral is a line where angle minus log radius is constant. Using that combination as the input to a sine makes two arms that wind out from the core. Noise breaks the arms into dust and clumps, a falloff adds the bright core, and hashed points add stars. The whole disc rotates slowly.
---*/
float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (2.0 * fragCoord - res) / res.y * 1.3;
    uv.y *= 1.6;
    float r = length(uv), a = atan2(uv.y, uv.x) + time * 0.05;
    float arms = 0.5 + 0.5 * cos(2.0 * (a - 2.2 * log(r + 0.001)));
    float n = fbm(float2(a * 2.0, r * 6.0) + float2(0.0, -time * 0.05));
    float disc = exp(-r * 2.2);
    float3 col = float3(0.55, 0.65, 1.0) * pow(arms, 3.0) * n * disc * 2.5;
    col += float3(1.0, 0.85, 0.6) * exp(-r * 9.0) * 1.5;
    col *= 1.0 - 0.6 * smoothstep(0.45, 0.6, n) * arms;
    col += step(0.996, hash21(floor(fragCoord))) * 0.7;
    return float4(gammaOut(tonemap(col * 1.4)), 1.0);
}
