float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 3.0;
    float2 q = float2(fbm(p + float2(0.0, 0.0) + 0.05 * time), fbm(p + float2(5.2, 1.3)));
    float2 r = float2(fbm(p + 4.0 * q + float2(1.7, 9.2) + 0.12 * time), fbm(p + 4.0 * q + float2(8.3, 2.8) + 0.10 * time));
    float f = fbm(p + 4.0 * r);
    float3 col = lerp(float3(0.10, 0.12, 0.30), float3(0.85, 0.55, 0.35), saturate(f * f * 3.0));
    col = lerp(col, float3(0.05, 0.25, 0.30), saturate(length(q)));
    col = lerp(col, float3(0.95, 0.92, 0.85), saturate(r.x * r.x));
    return float4(col * (f * f * f + 0.6 * f * f + 0.5 * f) * 1.6, 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
