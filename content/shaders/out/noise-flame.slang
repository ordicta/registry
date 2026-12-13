float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = (fragCoord - float2(0.5 * res.x, 0.0)) / res.y;
    float2 q = float2(uv.x * 2.2, uv.y * 1.2 - time * 1.3);
    float n = fbm(q * 3.0);
    float shape = 1.0 - length(float2(uv.x * 3.0, (uv.y - 0.3) * 1.2));
    float f = saturate(shape * 1.4 - n * 0.9 + 0.2 - uv.y * 0.6);
    float3 col = float3(1.5 * f, 1.5 * f * f * f, f * f * f * f * f * f);
    col = saturate(col);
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
