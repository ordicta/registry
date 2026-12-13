float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float3 tonemap(float3 c) { c = max(c, 0.0); return c / (1.0 + c); }

float3 gammaOut(float3 c) { return pow(saturate(c), float3(0.4545, 0.4545, 0.4545)); }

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

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
