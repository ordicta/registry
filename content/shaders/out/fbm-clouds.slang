float2 rot(float2 p, float a) { float c = cos(a), s = sin(a); return float2(c * p.x - s * p.y, s * p.x + c * p.y); }

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float vnoise(float2 p) { float2 i = floor(p), f = frac(p); float2 u = f * f * (3.0 - 2.0 * f); return lerp(lerp(hash21(i), hash21(i + float2(1, 0)), u.x), lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), u.x), u.y); }

float fbm(float2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = rot(p, 0.5) * 2.02 + 17.0; a *= 0.5; } return s; }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 uv = fragCoord / res.y;
    float3 sky = lerp(float3(0.35, 0.6, 0.95), float3(0.1, 0.3, 0.75), fragCoord.y / res.y);
    float2 p = uv * 3.0 + float2(time * 0.06, 0.0);
    float n = fbm(p) * 0.65 + fbm(p * 2.0 + float2(time * 0.1, 3.0)) * 0.35;
    float cover = smoothstep(0.45, 0.75, n);
    float shadeN = fbm(p + float2(0.05, -0.05) * 3.0);
    float3 cloud = lerp(float3(0.65, 0.68, 0.75), float3(1.0, 1.0, 1.0), smoothstep(0.4, 0.7, shadeN));
    return float4(lerp(sky, cloud, cover), 1.0);
}

// Entry point shared by every shader. flipY is 1 when the target's pixel origin is top-left.
struct Uniforms { float2 resolution; float time; float flipY; };
[[vk::binding(0, 0)]] ConstantBuffer<Uniforms> u;

[shader("fragment")]
float4 fragMain(float4 pos : SV_Position) : SV_Target {
    float2 p = float2(pos.x, u.flipY > 0.5 ? u.resolution.y - pos.y : pos.y);
    return shade(p, u.resolution, u.time);
}
