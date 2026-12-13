static const float PI = 3.14159265;

static const float TAU = 6.28318531;

float hash21(float2 p) { float3 q = frac(float3(p.x, p.y, p.x) * 0.1031); q += dot(q, q.yzx + 33.33); return frac((q.x + q.y) * q.z); }

float3 palette(float t, float3 a, float3 b, float3 c, float3 d) { return a + b * cos(TAU * (c * t + d)); }

float3 rainbow(float t) { return palette(t, float3(0.5, 0.5, 0.5), float3(0.5, 0.5, 0.5), float3(1.0, 1.0, 1.0), float3(0.0, 0.33, 0.67)); }

float4 shade(float2 fragCoord, float2 res, float time) {
    float2 p = fragCoord / res.y * 8.0 + float2(time * 0.2, 0.0);
    float2 ip = floor(p), fp = frac(p) - 0.5;
    if (hash21(ip) > 0.5) fp.x = -fp.x;
    float2 c = fp.x > -fp.y ? float2(0.5, 0.5) : float2(-0.5, -0.5);
    float2 q = fp - c;
    float d = abs(length(q) - 0.5);
    float ang = atan2(q.y, q.x);
    float dash = step(0.5, frac(ang * 2.0 / PI * 2.0 - time * 1.5));
    float3 bg = float3(0.05, 0.06, 0.1);
    float3 col = lerp(bg, rainbow(hash21(ip) * 0.3 + 0.55) * (0.6 + 0.4 * dash), smoothstep(0.12, 0.08, d));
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
