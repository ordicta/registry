float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 2.5;
    float h = fbm(p + float2(time * 0.04, time * 0.02));
    float v = h * 30.0;
    float w = fwidth(v);
    float line = 1.0 - smoothstep(0.0, w * 1.2, abs(frac(v) - 0.5) * 2.0 - 1.0 + w * 2.0);
    float major = 1.0 - smoothstep(0.0, w * 2.0, abs(frac(v / 5.0) - 0.5) * 10.0 - 5.0 + w * 3.0);
    float3 base = lerp(float3(0.05, 0.08, 0.1), float3(0.12, 0.2, 0.18), h);
    float3 col = base + float3(0.4, 0.9, 0.7) * saturate(line * 0.5 + major);
    return float4(col, 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
